import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'payment_webhook_events'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('provider', 50).notNullable().defaultTo('stripe')
      table.string('event_id', 255).notNullable().unique()
      table.string('event_type', 120).notNullable()
      table.text('payload_json').notNullable()
      table.string('processing_status', 50).notNullable()
      table.timestamp('processed_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['processing_status'])
      table.index(['event_type'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}