import { loadAddresses, saveAddresses } from './storage'

beforeEach(() => localStorage.clear())

describe('loadAddresses', () => {
  test('何も保存されていなければ空の配列', () => {
    expect(loadAddresses()).toEqual([])
  })

  test('保存されている TODO を読み込む', () => {
    const addresses = [{ id: 'a', text: '札幌' }]
    localStorage.setItem('Addresses', JSON.stringify(addresses))
    expect(loadAddresses()).toEqual(addresses)
  })

  test('壊れた JSON なら空の配列', () => {
    localStorage.setItem('Addresses', '{壊れた')
    expect(loadAddresses()).toEqual([])
  })
})

describe('saveAddresses', () => {
  test('保存したものを loadAddresses で読み戻せる', () => {
    const addresses = [{ id: 'b', text: '石狩' }]
    saveAddresses(addresses)
    expect(loadAddresses()).toEqual(addresses)
  })
})
