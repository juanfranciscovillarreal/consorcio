<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-format-list-bulleted" size="x-small" start></v-icon>
                        Rubros
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nuevo" border @click="add"></v-btn>
                </v-toolbar>
            </template>

            <template v-slot:item.rubroPrincipal="{ item }">
                {{ item.rubroPrincipal ? rubroTitle(item.rubroPrincipal) : '—' }}
            </template>

            <template v-slot:item.actions="{ item }">
                <div class="d-flex ga-2 justify-end">
                    <v-icon color="medium-emphasis" icon="mdi-pencil" size="small" @click="edit(item.id)"></v-icon>
                    <v-icon color="medium-emphasis" icon="mdi-delete" size="small" @click="remove(item.id)"></v-icon>
                </div>
            </template>

            <template v-slot:no-data>
                <v-btn prepend-icon="mdi-backup-restore" rounded="lg" text="Actualizar" variant="text" border
                    @click="reset"></v-btn>
            </template>
        </v-data-table>
    </v-sheet>

    <v-alert v-if="saveError && !dialog && !dialogDelete" class="mt-3" type="error" variant="tonal">
        {{ saveError }}
    </v-alert>

    <v-dialog v-model="dialog" max-width="700">
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nuevo'} rubro`"
            :title="`${isEditing ? 'Modificar' : 'Nuevo'} rubro`">
            <template v-slot:text>
                <v-form>
                    <v-row>
                        <v-col cols="12" sm="6">
                            <v-text-field v-model="formModel.nombre" label="Nombre"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="6">
                            <v-text-field v-model="formModel.descripcion" label="Descripción"></v-text-field>
                        </v-col>
                        <v-col cols="12">
                            <v-select v-model="formModel.rubroPrincipal" :items="rubrosDisponibles"
                                :item-title="rubroTitle" return-object clearable label="Rubro Principal (opcional)">
                            </v-select>
                        </v-col>
                    </v-row>

                    <v-alert v-if="saveError" class="mb-3" type="error" variant="tonal">
                        No se pudo guardar el rubro: {{ saveError }}
                    </v-alert>

                    <v-divider></v-divider>
                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <v-btn text="Cancelar" variant="plain" @click="dialog = false"></v-btn>
                        <v-btn text="Aceptar" color="success" @click="save"></v-btn>
                    </v-card-actions>
                </v-form>
            </template>
        </v-card>
    </v-dialog>

    <v-dialog v-model="dialogDelete" max-width="420">
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar el rubro?">
            <v-alert v-if="saveError" class="mx-4" type="error" variant="tonal">
                {{ saveError }}
            </v-alert>
            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn text="Cancelar" variant="plain" @click="dialogDelete = false"></v-btn>
                <v-btn text="Aceptar" color="success" @click="confirmRemove"></v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup>
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useIndexedDB } from '@/composables/indexedDb'

const { error, getAll, saveItem, deleteItem } = useIndexedDB('MiAppDB')

const datos = ref([])
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(null)
const saveError = ref('')
const isEditing = computed(() => Boolean(formModel.value.id))
const rubrosDisponibles = computed(() =>
    datos.value.filter((rubro) => rubro.id !== formModel.value.id),
)

const headers = [
    { title: 'Nombre', key: 'nombre', align: 'start' },
    { title: 'Descripción', key: 'descripcion', align: 'start' },
    { title: 'Rubro Principal', key: 'rubroPrincipal', align: 'start' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

function rubroTitle(rubro) {
    if (!rubro) return ''
    return rubro.nombre || rubro.descripcion || `Rubro ${rubro.id}`
}

function createNewRecord() {
    return { nombre: '', descripcion: '', rubroPrincipal: null }
}

function add() {
    formModel.value = createNewRecord()
    saveError.value = ''
    dialog.value = true
}

function edit(id) {
    const found = datos.value.find((rubro) => rubro.id === id)
    if (!found) return

    formModel.value = {
        id: found.id,
        nombre: found.nombre || '',
        descripcion: found.descripcion || '',
        rubroPrincipal: found.rubroPrincipal || null,
    }
    saveError.value = ''
    dialog.value = true
}

function remove(id) {
    idToDelete.value = id
    saveError.value = ''
    dialogDelete.value = true
}

async function save() {
    saveError.value = ''
    const id = formModel.value.id
        || Math.max(0, ...datos.value.map((rubro) => Number(rubro.id) || 0)) + 1

    await saveItem('Rubro', {
        id,
        nombre: formModel.value.nombre,
        descripcion: formModel.value.descripcion,
        idRubro: formModel.value.rubroPrincipal?.id ?? null,
    })

    if (error.value) {
        saveError.value = error.value
        return
    }
    dialog.value = false
    await reset()
}

async function confirmRemove() {
    saveError.value = ''
    try {
        const [rubros, detalles] = await Promise.all([
            loadStore('Rubro'),
            loadStore('LiqDetalle'),
        ])
        const referencedByRubro = rubros.some((rubro) =>
            rubro.id !== idToDelete.value && rubro.idRubro === idToDelete.value,
        )
        const referencedByLiquidacion = detalles.some((detalle) =>
            detalle.idRubro === idToDelete.value || detalle.idRubro === idToDelete.value,
        )
        if (referencedByRubro || referencedByLiquidacion) {
            saveError.value = 'No se puede eliminar: el rubro está asociado a otro rubro o a una liquidación.'
            return
        }

        await deleteItem('Rubro', idToDelete.value)
        if (error.value) throw new Error(error.value)
        dialogDelete.value = false
        await reset()
    } catch (err) {
        saveError.value = err.message
    }
}

async function loadStore(storeName) {
    const items = await getAll(storeName)
    if (!items) throw new Error(error.value || `No se pudo cargar ${storeName}.`)
    return items
}

async function reset() {
    saveError.value = ''
    try {
        const rubros = await loadStore('Rubro')
        datos.value = rubros.map((rubro) => ({
            ...rubro,
            rubroPrincipal: rubros.find((item) => item.id === rubro.idRubro) || null,
        }))
    } catch (err) {
        saveError.value = err.message
    }
}

onMounted(reset)
</script>
