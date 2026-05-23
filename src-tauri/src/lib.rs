use notify::{Event, EventKind, RecommendedWatcher, RecursiveMode, Watcher};
use serde::Serialize;
use std::fs;
use std::sync::Mutex;
use tauri::Emitter;

#[derive(Serialize, Clone)]
struct FileChangedPayload {
    path: String,
}

struct WatcherState(Mutex<Vec<RecommendedWatcher>>);

#[tauri::command]
fn read_local_file(path: String) -> Result<String, String> {
    let content = fs::read(&path).map_err(|e| format!("Failed to read file: {e}"))?;
    String::from_utf8(content).map_err(|_| {
        "File is not valid UTF-8. Only UTF-8 encoded files are supported.".to_string()
    })
}

#[tauri::command]
fn write_local_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, &content).map_err(|e| format!("Failed to write file: {e}"))
}

#[tauri::command]
fn show_save_dialog() -> Result<Option<String>, String> {
    let file = rfd::FileDialog::new()
        .add_filter("Text & Markdown", &["txt", "md"])
        .set_file_name("untitled.md")
        .save_file();
    Ok(file.map(|p| p.to_string_lossy().to_string()))
}

#[tauri::command]
fn pick_directory() -> Result<Option<String>, String> {
    let dir = rfd::FileDialog::new().pick_folder();
    Ok(dir.map(|p| p.to_string_lossy().to_string()))
}

#[derive(Serialize, Clone)]
struct NoteInfo {
    path: String,
    name: String,
    content: String,
    modified_at: u64,
    word_count: usize,
    first_line: String,
}

#[tauri::command]
fn get_workspace_notes(dir: String) -> Result<Vec<NoteInfo>, String> {
    let entries = fs::read_dir(&dir).map_err(|e| format!("Failed to read directory: {e}"))?;
    let mut notes = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| format!("Failed to read entry: {e}"))?;
        let path = entry.path();
        if path.is_file() {
            if let Some(ext) = path.extension() {
                let ext = ext.to_string_lossy().to_lowercase();
                if ext == "txt" || ext == "md" {
                    let content = fs::read_to_string(&path)
                        .map_err(|e| format!("Failed to read {}: {e}", path.display()))?;
                    let metadata = fs::metadata(&path)
                        .map_err(|e| format!("Failed to get metadata: {e}"))?;
                    let modified_at = metadata
                        .modified()
                        .ok()
                        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                        .map(|d| d.as_secs())
                        .unwrap_or(0);
                    let first_line = content.lines().find(|l| !l.is_empty()).unwrap_or("").to_string();
                    let word_count = count_words_cjk(&content);
                    notes.push(NoteInfo {
                        path: path.to_string_lossy().to_string(),
                        name: path.file_stem().unwrap_or_default().to_string_lossy().to_string(),
                        content,
                        modified_at,
                        word_count,
                        first_line,
                    });
                }
            }
        }
    }
    Ok(notes)
}

#[tauri::command]
fn scan_workspace(dir: String) -> Result<Vec<String>, String> {
    let entries = fs::read_dir(&dir).map_err(|e| format!("Failed to read directory: {e}"))?;
    let mut files = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| format!("Failed to read directory entry: {e}"))?;
        let path = entry.path();
        if path.is_file() {
            if let Some(ext) = path.extension() {
                let ext = ext.to_string_lossy().to_lowercase();
                if ext == "txt" || ext == "md" {
                    files.push(path.to_string_lossy().to_string());
                }
            }
        }
    }
    Ok(files)
}

#[tauri::command]
fn watch_file(
    path: String,
    app_handle: tauri::AppHandle,
    state: tauri::State<'_, WatcherState>,
) -> Result<(), String> {
    let watch_dir = std::path::PathBuf::from(&path)
        .parent()
        .map(|p| p.to_path_buf())
        .unwrap_or_else(|| std::path::PathBuf::from("."));

    let app = app_handle.clone();
    let target_path = std::path::PathBuf::from(&path);

    let mut watcher: RecommendedWatcher = Watcher::new(
        move |res: Result<Event, notify::Error>| {
            if let Ok(event) = res {
                if matches!(event.kind, EventKind::Modify(_) | EventKind::Create(_)) {
                    for event_path in &event.paths {
                        if event_path.file_name() == target_path.file_name() {
                            let _ = app.emit(
                                "file-changed",
                                FileChangedPayload {
                                    path: path.clone(),
                                },
                            );
                        }
                    }
                }
            }
        },
        notify::Config::default(),
    )
    .map_err(|e| format!("Failed to create file watcher: {e}"))?;

    watcher
        .watch(&watch_dir, RecursiveMode::NonRecursive)
        .map_err(|e| format!("Failed to start watching file: {e}"))?;

    state
        .0
        .lock()
        .map_err(|e| format!("Failed to acquire lock: {e}"))?
        .push(watcher);

    Ok(())
}

#[tauri::command]
fn delete_file(path: String) -> Result<(), String> {
    trash::delete(&path).map_err(|e| format!("Failed to delete file: {e}"))
}

#[tauri::command]
fn rename_file(old_path: String, new_path: String) -> Result<(), String> {
    fs::rename(&old_path, &new_path).map_err(|e| format!("Failed to rename file: {e}"))
}

#[tauri::command]
fn copy_file(src: String, dest: String) -> Result<(), String> {
    fs::copy(&src, &dest).map_err(|e| format!("Failed to copy file: {e}"))?;
    Ok(())
}

#[tauri::command]
fn open_file_dialog() -> Result<Option<String>, String> {
    let file = rfd::FileDialog::new()
        .add_filter("Text & Markdown", &["txt", "md"])
        .pick_file();
    Ok(file.map(|p| p.to_string_lossy().to_string()))
}

fn count_words_cjk(content: &str) -> usize {
    let mut count = 0;
    let mut i = 0;
    let chars: Vec<char> = content.chars().collect();
    while i < chars.len() {
        let c = chars[i];
        if (c >= '\u{4e00}' && c <= '\u{9fff}')
            || (c >= '\u{3400}' && c <= '\u{4dbf}')
            || (c >= '\u{f900}' && c <= '\u{faff}')
        {
            count += 1;
            i += 1;
        } else if c.is_whitespace() {
            i += 1;
        } else if c.is_ascii_alphanumeric() {
            while i < chars.len() && chars[i].is_ascii_alphanumeric() {
                i += 1;
            }
            count += 1;
        } else {
            i += 1;
        }
    }
    count
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(WatcherState(Mutex::new(Vec::new())))
        .invoke_handler(tauri::generate_handler![
            read_local_file,
            write_local_file,
            show_save_dialog,
            pick_directory,
            scan_workspace,
            get_workspace_notes,
            watch_file,
            delete_file,
            rename_file,
            copy_file,
            open_file_dialog,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::tempdir;

    #[test]
    fn test_read_local_file_ok() {
        let dir = tempdir().unwrap();
        let path = dir.path().join("hello.txt");
        fs::write(&path, "Hello, 素简!").unwrap();

        let result = read_local_file(path.to_string_lossy().to_string());
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), "Hello, 素简!");
    }

    #[test]
    fn test_read_local_file_not_found() {
        let dir = tempdir().unwrap();
        let result = read_local_file(dir.path().join("nonexistent.txt").to_string_lossy().to_string());
        assert!(result.is_err());
    }

    #[test]
    fn test_read_local_file_non_utf8() {
        let dir = tempdir().unwrap();
        let path = dir.path().join("binary.bin");
        fs::write(&path, &[0xFF, 0xFE, 0x00, 0xDD]).unwrap();

        let result = read_local_file(path.to_string_lossy().to_string());
        assert!(result.is_err());
        let err = result.unwrap_err();
        assert!(
            err.contains("UTF-8") || err.contains("utf-8") || err.contains("encoding")
        );
    }

    #[test]
    fn test_write_local_file_ok() {
        let dir = tempdir().unwrap();
        let path = dir.path().join("output.txt");

        let result =
            write_local_file(path.to_string_lossy().to_string(), "你好世界".to_string());
        assert!(result.is_ok());

        let content = fs::read_to_string(&path).unwrap();
        assert_eq!(content, "你好世界");
    }

    #[test]
    fn test_write_local_file_invalid_path() {
        let dir = tempdir().unwrap();
        let result = write_local_file(
            dir.path().join("nonexistent").join("dir").join("file.txt").to_string_lossy().to_string(),
            "content".to_string(),
        );
        assert!(result.is_err());
    }

    #[test]
    fn test_scan_workspace_finds_txt_and_md() {
        let dir = tempdir().unwrap();
        fs::write(dir.path().join("a.txt"), "").unwrap();
        fs::write(dir.path().join("b.md"), "").unwrap();
        fs::write(dir.path().join("c.rs"), "").unwrap();
        fs::write(dir.path().join("d.jpg"), "").unwrap();

        let result = scan_workspace(dir.path().to_string_lossy().to_string());
        assert!(result.is_ok());
        let files = result.unwrap();
        assert_eq!(files.len(), 2);
        assert!(files.iter().any(|f| f.ends_with("a.txt")));
        assert!(files.iter().any(|f| f.ends_with("b.md")));
    }

    #[test]
    fn test_scan_workspace_nonexistent_dir() {
        let dir = tempdir().unwrap();
        let result = scan_workspace(dir.path().join("nonexistent").to_string_lossy().to_string());
        assert!(result.is_err());
    }

    #[test]
    fn test_scan_workspace_empty_dir() {
        let dir = tempdir().unwrap();
        let result = scan_workspace(dir.path().to_string_lossy().to_string());
        assert!(result.is_ok());
        assert!(result.unwrap().is_empty());
    }

    #[test]
    fn test_rename_file_ok() {
        let dir = tempdir().unwrap();
        let old = dir.path().join("old_name.txt");
        let new = dir.path().join("new_name.md");
        fs::write(&old, "content").unwrap();

        let result = rename_file(
            old.to_string_lossy().to_string(),
            new.to_string_lossy().to_string(),
        );
        assert!(result.is_ok());
        assert!(!old.exists());
        assert!(new.exists());
        assert_eq!(fs::read_to_string(&new).unwrap(), "content");
    }

    #[test]
    fn test_rename_file_not_found() {
        let dir = tempdir().unwrap();
        let old = dir.path().join("nonexistent.txt");
        let new = dir.path().join("still_gone.txt");

        let result = rename_file(
            old.to_string_lossy().to_string(),
            new.to_string_lossy().to_string(),
        );
        assert!(result.is_err());
    }

    #[test]
    fn test_copy_file_ok() {
        let dir = tempdir().unwrap();
        let src = dir.path().join("source.txt");
        let dest = dir.path().join("destination.txt");
        fs::write(&src, "copied content").unwrap();

        let result = copy_file(
            src.to_string_lossy().to_string(),
            dest.to_string_lossy().to_string(),
        );
        assert!(result.is_ok());
        assert!(src.exists());
        assert!(dest.exists());
        assert_eq!(fs::read_to_string(&dest).unwrap(), "copied content");
    }

    #[test]
    fn test_copy_file_source_not_found() {
        let dir = tempdir().unwrap();
        let src = dir.path().join("nonexistent.txt");
        let dest = dir.path().join("dest.txt");

        let result = copy_file(
            src.to_string_lossy().to_string(),
            dest.to_string_lossy().to_string(),
        );
        assert!(result.is_err());
    }

    #[test]
    fn test_delete_file_ok() {
        let dir = tempdir().unwrap();
        let path = dir.path().join("to_delete.txt");
        fs::write(&path, "delete me").unwrap();

        let result = delete_file(path.to_string_lossy().to_string());
        assert!(result.is_ok());
    }

    #[test]
    fn test_delete_file_not_found() {
        let dir = tempdir().unwrap();
        let result =
            delete_file(dir.path().join("nonexistent_file_to_delete.txt").to_string_lossy().to_string());
        assert!(result.is_err());
    }
}
