import * as SQLite from 'expo-sqlite';

let db = null;

// ─────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────
export async function initDatabase() {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('homelist.db');

  await db.execAsync(`PRAGMA journal_mode = WAL;`);
  await db.execAsync(`PRAGMA foreign_keys = ON;`);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT    NOT NULL UNIQUE,
      icon TEXT    NOT NULL DEFAULT 'tag'
    );

    CREATE TABLE IF NOT EXISTS products (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id   INTEGER NOT NULL REFERENCES categories(id) ON DELETE SET NULL,
      name          TEXT    NOT NULL,
      unit          TEXT    NOT NULL DEFAULT 'und'
    );

    CREATE TABLE IF NOT EXISTS stores (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS exchange_rates (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      currency     TEXT    NOT NULL UNIQUE CHECK(currency IN ('COP','VES')),
      rate_to_usd  REAL    NOT NULL,
      updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shopping_lists (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT    NOT NULL,
      status       TEXT    NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed')),
      created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS shopping_list_items (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      list_id      INTEGER NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
      product_id   INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity     REAL    NOT NULL DEFAULT 1,
      checked      INTEGER NOT NULL DEFAULT 0 CHECK(checked IN (0, 1)),
      price        REAL    DEFAULT 0,
      currency     TEXT    DEFAULT 'USD' CHECK(currency IN ('USD','COP','VES')),
      store_id     INTEGER REFERENCES stores(id) ON DELETE SET NULL
    );
  `);

  try {
    await db.execAsync('ALTER TABLE shopping_list_items ADD COLUMN store_id INTEGER REFERENCES stores(id) ON DELETE SET NULL;');
  } catch (e) {
    // La columna ya existe
  }

  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_shopping_lists_status
      ON shopping_lists(status);
    CREATE INDEX IF NOT EXISTS idx_shopping_lists_completed_at
      ON shopping_lists(completed_at);
    CREATE INDEX IF NOT EXISTS idx_shopping_list_items_list_id
      ON shopping_list_items(list_id);
    CREATE INDEX IF NOT EXISTS idx_shopping_list_items_product_id
      ON shopping_list_items(product_id);
  `);

  await _seedInitialData();

  return db;
}

export async function resetDatabaseForMigration() {
  const db_instance = await SQLite.openDatabaseAsync('homelist.db');
  await db_instance.execAsync('PRAGMA foreign_keys = OFF;');
  await db_instance.execAsync(`
    DROP TABLE IF EXISTS purchase_history;
    DROP TABLE IF EXISTS shopping_list_items;
    DROP TABLE IF EXISTS shopping_lists;
    DROP TABLE IF EXISTS products;
  `);
  await db_instance.execAsync('PRAGMA foreign_keys = ON;');
  console.log("Old tables explicitly dropped for migration.");
}

export function getDatabase() {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.');
  return db;
}

// ─────────────────────────────────────────────
// SEED
// ─────────────────────────────────────────────
async function _seedInitialData() {
  const existing = await db.getFirstAsync('SELECT COUNT(*) as count FROM categories');
  if (existing.count > 0) return;

  await db.runAsync(
    `INSERT OR IGNORE INTO categories (name, icon) VALUES
      ('Limpieza',  'sparkles'),
      ('Víveres',   'shopping-basket'),
      ('Proteína',  'beef'),
      ('Verdura',   'leaf'),
      ('Otros',     'box')`
  );

  await db.runAsync(
    `INSERT OR IGNORE INTO exchange_rates (currency, rate_to_usd) VALUES
      ('COP', 4100.00),
      ('VES', 36.50)`
  );
}

// ─────────────────────────────────────────────
// CATEGORÍAS
// ─────────────────────────────────────────────
export async function getCategories() {
  return await getDatabase().getAllAsync(
    'SELECT * FROM categories ORDER BY name ASC'
  );
}

export async function createCategory(name, icon = 'tag') {
  const existing = await getDatabase().getFirstAsync(
    'SELECT id FROM categories WHERE LOWER(name) = LOWER(?)', [name.trim()]
  );
  if (existing) return existing.id;

  const result = await getDatabase().runAsync(
    'INSERT INTO categories (name, icon) VALUES (?, ?)',
    [name.trim(), icon]
  );
  return result.lastInsertRowId;
}

export async function updateCategory(id, name, icon) {
  await getDatabase().runAsync(
    'UPDATE categories SET name = ?, icon = ? WHERE id = ?',
    [name.trim(), icon, id]
  );
}

export async function deleteCategory(id) {
  // SQLite with core PRAGMA foreign_keys = ON will CASCADE or SET NULL 
  // depending on 'ON DELETE SET NULL' declared on products table.
  await getDatabase().runAsync('DELETE FROM categories WHERE id = ?', [id]);
}

// ─────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────
export async function getProductsWithCategory() {
  return await getDatabase().getAllAsync(`
    SELECT
      p.*,
      c.name  AS category_name,
      c.icon  AS category_icon
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY c.name ASC, p.name ASC
  `);
}

export async function getProductById(id) {
  return await getDatabase().getFirstAsync(
    `SELECT p.*, c.name AS category_name FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = ?`,
    [id]
  );
}

export async function createProduct({ category_id, name, unit = 'und' }) {
  const result = await getDatabase().runAsync(
    `INSERT INTO products (category_id, name, unit)
     VALUES (?, ?, ?)`,
    [category_id, name.trim(), unit]
  );
  return result.lastInsertRowId;
}

export async function updateProduct(id, { name, category_id, unit }) {
  await getDatabase().runAsync(
    `UPDATE products SET name = ?, category_id = ?, unit = ?
     WHERE id = ?`,
    [name, category_id, unit, id]
  );
}

export async function deleteProduct(id) {
  await getDatabase().runAsync('DELETE FROM products WHERE id = ?', [id]);
}

// ─────────────────────────────────────────────
// TIENDAS
// ─────────────────────────────────────────────
export async function getStores() {
  return await getDatabase().getAllAsync('SELECT * FROM stores ORDER BY name ASC');
}

export async function createStore(name) {
  const existing = await getDatabase().getFirstAsync(
    'SELECT id FROM stores WHERE LOWER(name) = LOWER(?)', [name.trim()]
  );
  if (existing) return existing.id;

  const result = await getDatabase().runAsync(
    'INSERT INTO stores (name) VALUES (?)', [name.trim()]
  );
  return result.lastInsertRowId;
}

export async function updateStore(id, name) {
  await getDatabase().runAsync(
    'UPDATE stores SET name = ? WHERE id = ?',
    [name.trim(), id]
  );
}

export async function deleteStore(id) {
  await getDatabase().runAsync('DELETE FROM stores WHERE id = ?', [id]);
}

// ─────────────────────────────────────────────
// SHOPPING LISTS
// ─────────────────────────────────────────────
export async function getActiveShoppingList() {
  const db = getDatabase();
  let list = await db.getFirstAsync("SELECT * FROM shopping_lists WHERE status = 'active' ORDER BY created_at DESC LIMIT 1");
  if (!list) {
    const result = await db.runAsync("INSERT INTO shopping_lists (name) VALUES ('Mi Lista Actual')");
    list = await db.getFirstAsync("SELECT * FROM shopping_lists WHERE id = ?", [result.lastInsertRowId]);
  }
  return list;
}

export async function getShoppingListHistory() {
  return await getDatabase().getAllAsync("SELECT * FROM shopping_lists WHERE status = 'completed' ORDER BY completed_at DESC");
}

export async function completeShoppingList(id) {
  await getDatabase().runAsync(
    "UPDATE shopping_lists SET status = 'completed', completed_at = datetime('now') WHERE id = ?",
    [id]
  );
}

// ─────────────────────────────────────────────
// SHOPPING LIST ITEMS
// ─────────────────────────────────────────────
export async function getListItems(list_id) {
  return await getDatabase().getAllAsync(`
    SELECT
      sli.*,
      p.name AS product_name,
      p.unit AS product_unit,
      c.name AS category_name,
      c.icon AS category_icon,
      s.name AS store_name
    FROM shopping_list_items sli
    JOIN products p ON sli.product_id = p.id
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN stores s ON sli.store_id = s.id
    WHERE sli.list_id = ?
    ORDER BY sli.checked ASC, c.name ASC, p.name ASC
  `, [list_id]);
}

export async function addListItem(list_id, product_id, quantity = 1) {
  const db = getDatabase();
  const existing = await db.getFirstAsync("SELECT * FROM shopping_list_items WHERE list_id = ? AND product_id = ?", [list_id, product_id]);

  if (existing) {
    await db.runAsync("UPDATE shopping_list_items SET quantity = quantity + ? WHERE id = ?", [quantity, existing.id]);
    return existing.id;
  } else {
    const result = await db.runAsync(
      "INSERT INTO shopping_list_items (list_id, product_id, quantity) VALUES (?, ?, ?)",
      [list_id, product_id, quantity]
    );
    return result.lastInsertRowId;
  }
}

export async function updateListItem(id, quantity, price, currency, store_id = null) {
  await getDatabase().runAsync(
    "UPDATE shopping_list_items SET quantity = ?, price = ?, currency = ?, store_id = ? WHERE id = ?",
    [quantity, price, currency, store_id, id]
  );
}

export async function toggleListItemChecked(id, checked) {
  await getDatabase().runAsync(
    "UPDATE shopping_list_items SET checked = ? WHERE id = ?",
    [checked ? 1 : 0, id]
  );
}

export async function purchaseListItem(id, price, currency, store_id = null) {
  await getDatabase().runAsync(
    `UPDATE shopping_list_items
     SET checked = 1, price = ?, currency = ?, store_id = ?
     WHERE id = ?`,
    [price, currency, store_id, id]
  );
}

export async function removeListItem(id) {
  await getDatabase().runAsync("DELETE FROM shopping_list_items WHERE id = ?", [id]);
}

/**
 * Asigna una tienda a múltiples ítems de lista en una sola transacción.
 * @param {number[]} itemIds  - IDs de shopping_list_items
 * @param {number}   storeId  - ID de la tienda
 */
export async function bulkUpdateStoreForItems(itemIds, storeId) {
  if (!itemIds || itemIds.length === 0) return;
  const db = getDatabase();
  await db.withTransactionAsync(async () => {
    for (const id of itemIds) {
      await db.runAsync(
        'UPDATE shopping_list_items SET store_id = ? WHERE id = ?',
        [storeId, id]
      );
    }
  });
}

// ─────────────────────────────────────────────
// ÚLTIMO PRECIO POR PRODUCTO
// ─────────────────────────────────────────────

/**
 * Retorna un mapa { product_id: { price, currency } } con el último precio
 * registrado en listas completadas para cada producto.
 */
export async function getLastPricesMap() {
  const rows = await getDatabase().getAllAsync(`
    SELECT sli.product_id, sli.price, sli.currency, MAX(sl.completed_at) AS last_date
    FROM shopping_list_items sli
    JOIN shopping_lists sl ON sli.list_id = sl.id
    WHERE sl.status = 'completed' AND sli.price > 0
    GROUP BY sli.product_id
  `);
  const map = {};
  for (const row of rows) {
    map[row.product_id] = { price: row.price, currency: row.currency };
  }
  return map;
}

/**
 * Retorna { price, currency } del último precio registrado para un producto
 * en listas completadas, o null si no hay historial.
 */
export async function getLastPriceForProduct(product_id) {
  const row = await getDatabase().getFirstAsync(`
    SELECT sli.price, sli.currency, MAX(sl.completed_at) AS last_date
    FROM shopping_list_items sli
    JOIN shopping_lists sl ON sli.list_id = sl.id
    WHERE sli.product_id = ? AND sl.status = 'completed' AND sli.price > 0
    GROUP BY sli.product_id
  `, [product_id]);
  if (!row) return null;
  return { price: row.price, currency: row.currency };
}

// ─────────────────────────────────────────────
// TASAS DE CAMBIO
// ─────────────────────────────────────────────
export async function getExchangeRates() {
  return await getDatabase().getAllAsync(
    'SELECT * FROM exchange_rates ORDER BY currency ASC'
  );
}

export async function updateExchangeRate(currency, rate_to_usd) {
  await getDatabase().runAsync(
    `INSERT INTO exchange_rates (currency, rate_to_usd, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(currency) DO UPDATE SET
       rate_to_usd = excluded.rate_to_usd,
       updated_at  = excluded.updated_at`,
    [currency, rate_to_usd]
  );
}
