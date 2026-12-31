// E0502: 片方の分岐で借用を返すと、もう片方でも借用中とみなされる。
pub fn first_or_add(vals: &mut Vec<String>) -> &str {
    if let Some(v) = vals.first() {
        return v;
    }
    vals.push("none".into());
    &vals[0]
}
