import {addAddress,deleteAddress,createAddress} from "@/lib/address"

const sample=[
    {id:'a', text:'札幌'},
    {id:'b', text:'石狩'},
]

describe('createAddress', () => {
  test('textを指定して呼ぶと、idとtextを持つオブジェクトが返る', () => {
    const result = createAddress('室蘭')
    expect(result).toEqual({ id: expect.any(String), text: '室蘭' })
  })
})

describe('addAddress', () => {
  test('addressが1件増える', () => {
    const result = addAddress(sample, '室蘭')
    expect(result).toHaveLength(3)
    expect(result[2]).toEqual({ id: expect.any(String), text: '室蘭'})
  })

  test('元の配列は書き換えない', () => {
    const result = addAddress(sample, '室蘭')
    expect(result).not.toBe(sample)
    expect(sample).toHaveLength(2)
  })
})

describe('deleteAddress', () => {
  test('指定したidが1件削除する', () => {
    const result = deleteAddress(sample, 'a')
    expect(result).toEqual([{ id: 'b', text: '石狩' }])
  })

  test('存在しない id なら何も消えない', () => {
    const result = deleteAddress(sample, 'zzz')
    expect(result).toEqual(sample)
  })

  test('元の配列は書き換えない', () => {
    const result = deleteAddress(sample, 'a')
    expect(result).not.toBe(sample)
    expect(sample).toHaveLength(2)
  })
})