import { ref, onMounted } from 'vue'
import { openDB } from 'idb'

export function useIndexedDB(dbName, version = 4) {
  const error = ref(null)

  // Inicializa o abre la base de datos
  const initDB = async () => {
    return openDB(dbName, version, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('Administrador')) {
          db.createObjectStore('Administrador', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Encargado')) {
          db.createObjectStore('Encargado', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Propietario')) {
          db.createObjectStore('Propietario', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Proveedor')) {
          db.createObjectStore('Proveedor', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Consorcio')) {
          db.createObjectStore('Consorcio', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Unidad')) {
          db.createObjectStore('Unidad', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Liquidacion')) {
          db.createObjectStore('Liquidacion', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Concepto')) {
          db.createObjectStore('Concepto', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('Expensa')) {
          db.createObjectStore('Expensa', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('ExpDetalle')) {
          const expDetalle = db.createObjectStore('ExpDetalle', {
            keyPath: ['idExpensa', 'idConcepto'],
          })
          expDetalle.createIndex('idExpensa', 'idExpensa')
        }
        if (!db.objectStoreNames.contains('Rubro')) {
          db.createObjectStore('Rubro', { keyPath: 'id', autoIncrement: true })
        }
        if (!db.objectStoreNames.contains('LiqDetalle')) {
          const liqDetalle = db.createObjectStore('LiqDetalle', {
            keyPath: 'id',
            autoIncrement: true,
          })
          liqDetalle.createIndex('idLiquidacion', 'idLiquidacion')
        }
      },
    })
  }

  // Obtener todos los registros
  const getAll = async (storeName) => {
    error.value = null
    try {
      const db = await initDB()
      return await db.getAll(storeName)
    } catch (err) {
      error.value = err.message
    } finally {
    }
  }

  // Agregar o actualizar un registro
  const saveItem = async (storeName, item) => {
    error.value = null
    try {
      const db = await initDB()
      // Clona el objeto para evitar errores con los Proxies reactivos de Vue
      const plainItem = JSON.parse(JSON.stringify(item))
      await db.put(storeName, plainItem)
    } catch (err) {
      error.value = err.message
    }
  }

  // Eliminar un registro por ID
  const deleteItem = async (storeName, id) => {
    error.value = null
    try {
      const db = await initDB()
      await db.delete(storeName, id)
    } catch (err) {
      error.value = err.message
    }
  }

  const saveExpensa = async (expensa, detalles) => {
    error.value = null
    try {
      const db = await initDB()
      const transaction = db.transaction(['Expensa', 'ExpDetalle'], 'readwrite')
      const expensaStore = transaction.objectStore('Expensa')
      const detalleStore = transaction.objectStore('ExpDetalle')

      expensaStore.put(JSON.parse(JSON.stringify(expensa)))

      const existingKeys = await detalleStore.index('idExpensa').getAllKeys(expensa.id)
      await Promise.all(existingKeys.map((key) => detalleStore.delete(key)))
      detalles.forEach((detalle) => {
        detalleStore.put(JSON.parse(JSON.stringify(detalle)))
      })

      await transaction.done
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const deleteExpensa = async (id) => {
    error.value = null
    try {
      const db = await initDB()
      const transaction = db.transaction(['Expensa', 'ExpDetalle'], 'readwrite')
      const detalleStore = transaction.objectStore('ExpDetalle')
      const existingKeys = await detalleStore.index('idExpensa').getAllKeys(id)

      await Promise.all(existingKeys.map((key) => detalleStore.delete(key)))
      transaction.objectStore('Expensa').delete(id)
      await transaction.done
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const saveLiquidacion = async (liquidacion, detalles) => {
    error.value = null
    try {
      const db = await initDB()
      const transaction = db.transaction(['Liquidacion', 'LiqDetalle'], 'readwrite')
      const detalleStore = transaction.objectStore('LiqDetalle')

      transaction.objectStore('Liquidacion').put(JSON.parse(JSON.stringify(liquidacion)))

      const existingKeys = await detalleStore.index('idLiquidacion').getAllKeys(liquidacion.id)
      await Promise.all(existingKeys.map((key) => detalleStore.delete(key)))
      detalles.forEach((detalle) => {
        detalleStore.put(JSON.parse(JSON.stringify(detalle)))
      })

      await transaction.done
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const deleteLiquidacion = async (id) => {
    error.value = null
    try {
      const db = await initDB()
      const transaction = db.transaction(['Liquidacion', 'LiqDetalle'], 'readwrite')
      const detalleStore = transaction.objectStore('LiqDetalle')
      const existingKeys = await detalleStore.index('idLiquidacion').getAllKeys(id)

      await Promise.all(existingKeys.map((key) => detalleStore.delete(key)))
      transaction.objectStore('Liquidacion').delete(id)
      await transaction.done
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  // Cargar datos automáticamente al montar el componente
  //onMounted(getAll)

  return {
    error,
    getAll,
    saveItem,
    deleteItem,
    saveExpensa,
    deleteExpensa,
    saveLiquidacion,
    deleteLiquidacion,
  }
}
