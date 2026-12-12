import { test } from '@japa/runner'
import User from '#models/user'

test.group('smoke', () => {
  test('hashes passwords and verifies credentials', async ({ assert }) => {
    const email = `verify_${Date.now()}@example.com`
    const user = await User.create({ fullName: 'Verify', email, password: 'secret-passphrase' })

    assert.notEqual(user.password, 'secret-passphrase')

    const found = await User.verifyCredentials(email, 'secret-passphrase')
    assert.equal(found.id, user.id)

    await assert.rejects(() => User.verifyCredentials(email, 'wrong-passphrase'))
  })

  test('issues and verifies access tokens', async ({ assert }) => {
    const email = `token_${Date.now()}@example.com`
    const user = await User.create({ fullName: 'Token', email, password: 'secret-passphrase' })

    const token = await User.accessTokens.create(user, ['*'], { name: 'verify-token' })
    assert.isDefined(token.value)

    const verified = await User.accessTokens.verify(token.value!)
    assert.equal(verified?.tokenableId, user.id)
  })

  test('serves the index route', async ({ client }) => {
    const response = await client.get('/')
    response.assertStatus(200)
    response.assertBodyContains({ Hello: 'Welcome To PipeOps Adonis Js Example' })
  })
})
