// E0502: add_guest が name に触らなくても、b 全体の可変借用になる。
pub struct Booking { pub name: String, pub guests: u64 }

fn add_guest(b: &mut Booking) { b.guests += 1; }

pub fn run(b: &mut Booking) -> usize {
    let name = &b.name;
    add_guest(b);
    name.len()
}
