const test = require('brittle')
const { PassThrough } = require('bare-stream')
const KeyDecoder = require('./lib/key-decoder')

test('key decoder, plain character', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'a')
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('a')
})

test('key decoder, numeric character', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, '1')
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('1')
})

test('key decoder, non-alphanumeric', (t) => {
  t.plan(20)

  const stream = new PassThrough()

  const expected = ['-', ';', '$', '^', '[']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('-;$^[')
})

test('key decoder, diaeresis', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  const expected = ['ë']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('\u00eb')
})

test('key decoder, 1 wide emoji', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, '🍐')
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('🍐')
})

test('key decoder, ctrl + c', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'c')
      t.ok(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('\x03')
})

test('key decoder, single esc', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'escape')
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write('\x1b')
})

test('key decoder, double esc', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'escape')
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write('\x1b\x1b')
})

test('key decoder, meta alphanumeric lowercase', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'b')
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write('\x1bb')
})

test('key decoder, meta alphanumeric uppercase', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'f')
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.ok(key.shift)
    })
    .write('\x1bF')
})

test('key decoder, backspace', (t) => {
  t.plan(8)

  const stream = new PassThrough()

  stream.pipe(new KeyDecoder()).on('data', (key) => {
    t.is(key.name, 'backspace')
    t.absent(key.ctrl)
    t.absent(key.meta)
    t.absent(key.shift)
  })
  stream.write('\b')
  stream.write('\x7f')
})

test('key decoder, backspace with meta prefix', (t) => {
  t.plan(8)

  const stream = new PassThrough()

  stream.pipe(new KeyDecoder()).on('data', (key) => {
    t.is(key.name, 'backspace')
    t.absent(key.ctrl)
    t.ok(key.meta)
    t.absent(key.shift)
  })
  stream.write('\x1b\b')
  stream.write('\x1b\x7f')
})

test('key decoder, space', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'space')
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(' ')
})

test('key decoder, space with meta prefix', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'space')
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write('\x1b ')
})

test('key decoder, linefeed', (t) => {
  t.plan(4)

  const stream = new PassThrough()

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, 'linefeed')
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('\x0a')
})

test('key decoder, multiple characters', (t) => {
  t.plan(12)

  const stream = new PassThrough()

  const expected = ['a', 'b', 'linefeed']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write('ab\x0a')
})

test("key decoder, esc before non escapable char isn't emitted", (t) => {
  t.plan(8)

  const stream = new PassThrough()

  const expected = ['tab', 'escape']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write('\x1b\t\x1b')
})

test('key decoder, kitty key', (t) => {
  t.plan(30)

  const stream = new PassThrough()

  const sequences = ['\x1b[27u', '\x1b[9u', '\x1b[13u', '\x1b[32u', '\x1b[127u', '\x1b[97u']

  const expected = ['escape', 'tab', 'return', 'space', 'backspace', 'a']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty key with ctrl', (t) => {
  t.plan(20)

  const stream = new PassThrough()

  const sequences = ['\x1b[105;5u', '\x1b[32;5u', '\x1b[47;5u', '\x1b[57417;5u']

  const expected = ['i', 'space', '/', 'left']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.ok(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty key with meta', (t) => {
  t.plan(30)

  const stream = new PassThrough()

  const sequences = [
    '\x1b[98;3u',
    '\x1b[127;3u',
    '\x1b[47;3u',
    '\x1b[235;3u',
    '\x1b[65345;3u',
    '\x1b[127824;3u'
  ]

  const expected = ['b', 'backspace', '/', 'ë', 'ａ', '🍐']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.ok(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty key with shift', (t) => {
  t.plan(10)

  const stream = new PassThrough()

  const sequences = ['\x1b[9;2u', '\x1b[13;2u']

  const expected = ['tab', 'return']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.ok(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty key uppercase', (t) => {
  t.plan(10)

  const stream = new PassThrough()

  const sequences = ['\x1b[67;69u', '\x1b[68;69u']

  const expected = ['c', 'd']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.ok(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty keypad key', (t) => {
  t.plan(145)

  const stream = new PassThrough()

  const sequences = [
    '\x1b[57399u',
    '\x1b[57400u',
    '\x1b[57401u',
    '\x1b[57402u',
    '\x1b[57403u',
    '\x1b[57404u',
    '\x1b[57405u',
    '\x1b[57406u',
    '\x1b[57407u',
    '\x1b[57408u',
    '\x1b[57409u',
    '\x1b[57410u',
    '\x1b[57411u',
    '\x1b[57412u',
    '\x1b[57413u',
    '\x1b[57414u',
    '\x1b[57415u',
    '\x1b[57416u',
    '\x1b[57417u',
    '\x1b[57418u',
    '\x1b[57419u',
    '\x1b[57420u',
    '\x1b[57421u',
    '\x1b[57422u',
    '\x1b[57423u',
    '\x1b[57424u',
    '\x1b[57425u',
    '\x1b[57426u',
    '\x1b[57427u'
  ]

  const expected = [
    '0',
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
    '9',
    '.',
    '/',
    '*',
    '-',
    '+',
    'return',
    '=',
    ',',
    'left',
    'right',
    'up',
    'down',
    'pageup',
    'pagedown',
    'home',
    'end',
    'insert',
    'delete',
    'clear'
  ]

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, kitty key without a name', (t) => {
  t.plan(50)

  const stream = new PassThrough()

  const sequences = [
    '\x1b[97;9u',
    '\x1b[97;17u',
    '\x1b[97;33u',
    '\x1b[1u',
    '\x1b[128u',
    '\x1b[55296u',
    '\x1b[57344u',
    '\x1b[57358u',
    '\x1b[63743u',
    '\x1b[1114112u'
  ]

  const expected = [
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined',
    'undefined'
  ]

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, caps lock and num lock', (t) => {
  t.plan(25)

  const stream = new PassThrough()

  const sequences = ['\x1b[97;65u', '\x1b[1;65A', '\x1b[1;129B', '\x1b[3;129~', '\x1b[15;193~']

  const expected = ['a', 'up', 'down', 'delete', 'f5']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, ctrl with caps lock and num lock', (t) => {
  t.plan(15)

  const stream = new PassThrough()

  const sequences = ['\x1b[97;69u', '\x1b[1;133C', '\x1b[24;197~']

  const expected = ['a', 'right', 'f12']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.ok(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, ctrl + arrow keys', (t) => {
  t.plan(15)

  const stream = new PassThrough()

  const sequences = ['\x1b[5A', '\x1b[1;5A', '\x1b[2;5A']

  const expected = ['up', 'up', 'up']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.ok(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})

test('key decoder, unknown control sequence with long numbers', (t) => {
  t.plan(20)

  const stream = new PassThrough()

  const sequences = ['\x1b[12A', '\x1b[123456x', '\x1b[2;80R', '\x1b[24;80R']

  const expected = ['undefined', 'undefined', 'undefined', 'undefined']

  let i = 0

  stream
    .pipe(new KeyDecoder())
    .on('data', (key) => {
      t.is(key.sequence, sequences[i])
      t.is(key.name, expected[i++])
      t.absent(key.ctrl)
      t.absent(key.meta)
      t.absent(key.shift)
    })
    .write(sequences.join(''))
})
