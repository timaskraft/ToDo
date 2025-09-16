exports.up = function(knex) {
  return knex.schema.createTable('todos', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.string('title').notNullable();
    table.text('description');
    table.boolean('completed').defaultTo(false);
    table.timestamp('due_date');
    table.timestamps(true, true);
    
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.index('user_id');
    table.index('completed');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('todos');
};
