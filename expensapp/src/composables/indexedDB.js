import { ref, onMounted } from 'vue'
import { openDB } from 'idb'

export function useIndexedDB(dbName, version = 2) {
  const isLoading = ref(false)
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
      },
    })
  }

  // Obtener todos los registros
  const getAll = async (storeName) => {
    isLoading.value = true
    error.value = null
    try {
      const db = await initDB()
      return await db.getAll(storeName)
    } catch (err) {
      error.value = err.message
    } finally {
      isLoading.value = false
    }
  }

  // Agregar o actualizar un registro
  const saveItem = async (storeName, item) => {
    try {
      const db = await initDB()
      // Clona el objeto para evitar errores con los Proxies reactivos de Vue
      const plainItem = JSON.parse(JSON.stringify(item))
      await db.put(storeName, plainItem)
      await getAll() // Refresca la lista reactiva
    } catch (err) {
      error.value = err.message
    }
  }

  // Eliminar un registro por ID
  const deleteItem = async (storeName, id) => {
    try {
      const db = await initDB()
      await db.delete(storeName, id)
      await getAll()
    } catch (err) {
      error.value = err.message
    }
  }

  // Cargar datos automáticamente al montar el componente
  //onMounted(getAll)

  return {
    isLoading,
    error,
    getAll,
    saveItem,
    deleteItem,
  }
}
