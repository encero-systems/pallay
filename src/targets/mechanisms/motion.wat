;; motion/1 browser mechanism. Input records sorted by output slot then start.
;; Each record is seven little-endian i32s: slot byte offset, start, length,
;; stop, first, last, mode. The output follows the input in the same memory.
(module
 (memory (export "memory") 1 2)
 (func $divide (param $a i64) (param $b i64) (result i64)
    ;; Incan // rounds down. WebAssembly signed division truncates toward zero.
    (i64.sub (i64.div_s (local.get $a) (local.get $b))
      (i64.extend_i32_u (i64.lt_s (i64.rem_s (local.get $a) (local.get $b)) (i64.const 0)))))
 (func $value (param $r i32) (param $tick i32) (result i32)
    (local $age i32) (local $length i32) (local $mode i32)
    (local $first i32) (local $delta i64) (local $k i32) (local $stop i32)
    (local.set $first (i32.load offset=16 (local.get $r)))
    (local.set $stop (i32.load offset=12 (local.get $r)))
    (local.set $age (i32.sub (select (local.get $tick) (local.get $stop)
       (i32.lt_s (local.get $tick) (local.get $stop))) (i32.load offset=4 (local.get $r))))
    (if (i32.le_s (local.get $age) (i32.const 0)) (then (return (local.get $first))))
    (local.set $length (i32.load offset=8 (local.get $r)))
    (if (i32.ge_s (local.get $age) (local.get $length))
       (then (return (i32.load offset=20 (local.get $r)))))
    (local.set $mode (i32.load offset=24 (local.get $r)))
    (if (local.get $mode) (then
       (local.set $k (i32.wrap_i64 (i64.div_u (i64.mul (i64.extend_i32_u (local.get $age))
           (i64.const 1000)) (i64.extend_i32_u (local.get $length)))))
       (local.set $age (i32.div_u (i32.mul (i32.mul (local.get $k) (local.get $k))
          (i32.sub (i32.const 3000) (i32.mul (i32.const 2) (local.get $k)))) (i32.const 1000000)))
       (local.set $length (i32.const 1000))))
    (local.set $delta (i64.mul (i64.extend_i32_u (local.get $age))
       (i64.extend_i32_s (i32.sub (i32.load offset=20 (local.get $r)) (local.get $first)))))
    (if (i32.eq (local.get $mode) (i32.const 2)) (then
       (return (i32.sub (local.get $first) (i32.wrap_i64 (call $divide
           (i64.sub (i64.const 0) (local.get $delta)) (i64.extend_i32_u (local.get $length))))))))
    (i32.add (local.get $first) (i32.wrap_i64 (call $divide (local.get $delta)
          (i64.extend_i32_u (local.get $length))))))
 (func (export "sample") (param $end i32) (param $tick i32)
    (local $r i32) (local $slot i32) (local $prev i32)
    (block $done (loop $next
       (br_if $done (i32.ge_u (local.get $r) (local.get $end)))
       (local.set $slot (i32.load (local.get $r)))
       ;; Always write the earliest span. Future spans leave the held value alone.
       (if (i32.or (i32.ne (local.get $slot) (local.get $prev))
                    (i32.ge_s (local.get $tick) (i32.load offset=4 (local.get $r))))
          (then (i32.store (local.get $slot) (call $value (local.get $r) (local.get $tick)))))
       (local.set $prev (local.get $slot))
       (local.set $r (i32.add (local.get $r) (i32.const 28)))
       (br $next))))
)
