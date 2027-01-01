;; Pure integer field evaluation. The host checks stack depth, register bounds
;; and straight-line instruction count before passing the tape to this module.
(func $cos (param $k i64) (result i64)
 (local $q i64) (local $a i64) (local $b i64) (local $d i64) (local $v i64)
 (local.set $k (i64.rem_s (i64.add (i64.rem_s (local.get $k) (i64.const 200)) (i64.const 200)) (i64.const 200)))
 (local.set $q (i64.div_u (local.get $k) (i64.const 50)))
 (local.set $k (i64.rem_u (local.get $k) (i64.const 50)))
 (local.set $a (i64.sub (i64.const 5000) (i64.mul (i64.const 29) (local.get $k))))
 (local.set $b (i64.mul (i64.const 71) (local.get $k)))
 (local.set $d (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b))))
 (local.set $v (i64.div_u
    (select (i64.mul (i64.const 10000) (i64.sub (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b))))
            (i64.mul (i64.const 20000) (i64.mul (local.get $a) (local.get $b)))
            (i64.eqz (i64.and (local.get $q) (i64.const 1)))) (local.get $d)))
 (select (local.get $v) (i64.sub (i64.const 0) (local.get $v))
         (i32.or (i64.eqz (local.get $q)) (i64.eq (local.get $q) (i64.const 3)))))
(func (export "fields") (param $end i32) (param $sp i32)
 (local $pc i32) (local $op i32) (local $arg i32) (local $a i64) (local $b i64)
 (loop $step
   (local.set $op (i32.load (local.get $pc)))
   (local.set $arg (i32.load offset=4 (local.get $pc)))
   (local.set $pc (i32.add (local.get $pc) (i32.const 8)))
   (block $done
     (if (i32.lt_u (local.get $op) (i32.const 2)) (then
        (if (local.get $op)
          (then (i64.store (local.get $sp) (i64.load (local.get $arg))))
          (else (i64.store (local.get $sp) (i64.extend_i32_s (local.get $arg)))))
        (local.set $sp (i32.add (local.get $sp) (i32.const 8)))
        (br $done)))
     (local.set $sp (i32.sub (local.get $sp) (i32.const 8)))
     (local.set $b (i64.load (local.get $sp)))
     (if (i32.eq (local.get $op) (i32.const 2)) (then
       (i64.store (local.get $arg) (local.get $b)) (br $done)))
     (if (i32.eq (local.get $op) (i32.const 3)) (then
       (i64.store (local.get $sp) (call $cos (local.get $b)))
       (local.set $sp (i32.add (local.get $sp) (i32.const 8))) (br $done)))
     (local.set $a (i64.load (i32.sub (local.get $sp) (i32.const 8))))
     (block $write
       (if (i32.eq (local.get $op) (i32.const 4)) (then (local.set $a (i64.add (local.get $a) (local.get $b))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 5)) (then (local.set $a (i64.sub (local.get $a) (local.get $b))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 6)) (then (local.set $a (i64.mul (local.get $a) (local.get $b))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 7)) (then (local.set $a (call $divide (local.get $a) (local.get $b))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 8)) (then (local.set $a (i64.rem_s (local.get $a) (local.get $b))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 9)) (then (local.set $a (select (local.get $a) (local.get $b) (i64.gt_s (local.get $a) (local.get $b)))) (br $write)))
       (if (i32.eq (local.get $op) (i32.const 10)) (then (local.set $a (select (local.get $a) (local.get $b) (i64.lt_s (local.get $a) (local.get $b)))) (br $write)))
       (local.set $a (i64.extend_i32_u (i64.eq (local.get $a) (local.get $b)))))
     (i64.store (i32.sub (local.get $sp) (i32.const 8)) (local.get $a)))
   (br_if $step (i32.lt_u (local.get $pc) (local.get $end)))))
