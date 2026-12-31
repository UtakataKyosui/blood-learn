#[derive(Clone)]
pub struct Booking {
    pub name: String,
    pub guests: u64,
}

pub fn add_guest(b: &mut Booking) {
    b.guests += 1;
}

pub fn archive(b: Booking) -> String {
    b.name
}

/// 戻り値がどちらの引数を借りるかを 'a で書く。
pub fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

/// add_guest(b) は b 全体を借りるので、name の借用は先に終わらせる。
pub fn name_len_after_add(b: &mut Booking) -> usize {
    let len = b.name.len();
    add_guest(b);
    len
}

/// 条件つきで借用を返す形は通らないので、先に中身を埋める。
pub fn first_or_add(vals: &mut Vec<String>) -> &str {
    if vals.is_empty() {
        vals.push("none".into());
    }
    &vals[0]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn borrow_mutate_move() {
        let mut b = Booking {
            name: "Aoi".into(),
            guests: 2,
        };
        add_guest(&mut b);
        assert_eq!(b.guests, 3);
        assert_eq!(name_len_after_add(&mut b), 3);
        assert_eq!(archive(b), "Aoi");
    }

    #[test]
    fn borrows_across_functions() {
        assert_eq!(longer("Aoi", "Haruka"), "Haruka");
        assert_eq!(first_or_add(&mut vec![]), "none");
    }

    #[test]
    fn writing_through_a_reference_reaches_the_vec() {
        let mut rows = vec![Booking {
            name: "Aoi".into(),
            guests: 2,
        }];
        let r = &mut rows[0];
        r.guests = 5;
        assert_eq!(rows[0].guests, 5);
    }
}
