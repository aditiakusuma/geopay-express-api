import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'pricing_tiers'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('pricing_profile_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('pricing_profiles')
        .onDelete('CASCADE')

      table.integer('sequence').notNullable()
      table.integer('start_distance_meters').notNullable()
      table.integer('end_distance_meters').nullable()
      table.integer('flat_fee_amount').notNullable().defaultTo(0)
      table.integer('per_km_fee_amount').notNullable().defaultTo(0)
      table.integer('minimum_charge_amount').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['pricing_profile_id', 'sequence'])
      table.index(['pricing_profile_id', 'start_distance_meters'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}