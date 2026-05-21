use std::env;

fn main() {
    // Set Windows SDK variables so tauri-winres finds the correct RC.EXE
    env::set_var("WindowsSdkDir", r"C:\Program Files (x86)\Windows Kits\10\");
    env::set_var("WindowsSDKVersion", "10.0.26100.0");
    tauri_build::build()
}
