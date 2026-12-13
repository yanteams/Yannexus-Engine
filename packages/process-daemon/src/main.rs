fn main() {
    if let Err(error) = yannexus_pty::client::run_cli() {
        eprintln!("error: {error:#}");
        std::process::exit(1);
    }
}
