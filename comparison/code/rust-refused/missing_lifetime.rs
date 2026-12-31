// E0106: 戻り値がどちらを借りるのか書かれていない。
pub fn longer(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}
