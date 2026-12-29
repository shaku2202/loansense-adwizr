/**
 * sync() creates new tables but leaves existing ones alone. This adds columns introduced later,
 * without touching stored rows. Only nullable columns may be added this way.
 */
const addMissingColumns = async (sequelize, model) => {
    const queryInterface = sequelize.getQueryInterface();
    const table = model.getTableName();
    const existing = await queryInterface.describeTable(table);
    const missing = Object.entries(model.getAttributes()).filter(([name, attribute]) => !existing[name] && attribute.allowNull !== false);

    for (const [name, attribute] of missing) {
        await queryInterface.addColumn(table, name, attribute);
    }
    return missing.map(([name]) => name);
};

module.exports = addMissingColumns;
