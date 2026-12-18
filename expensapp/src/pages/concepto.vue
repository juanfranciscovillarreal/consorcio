<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-format-list-text" size="x-small" start></v-icon>
                        Conceptos
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nuevo" border @click="add"></v-btn>
                </v-toolbar>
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

    <v-dialog v-model="dialog" max-width="600">
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nuevo'} concepto`"
            :title="`${isEditing ? 'Modificar' : 'Nuevo'} concepto`">
            <template v-slot:text>
                <v-form ref="form">
                    <v-text-field v-model="formModel.descripcion" :counter="50" label="Descripción"
                        :rules="[descripcionRequired, rules.max50]"></v-text-field>

                    <v-alert v-if="saveError" class="mb-3" type="error" variant="tonal">
                        No se pudo guardar el concepto: {{ saveError }}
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
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar el concepto?">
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
import { useReglas } from '@/composables/reglas'

const { rules } = useReglas()
const { error, getAll, saveItem, deleteItem } = useIndexedDB('MiAppDB')

const datos = ref([])
const form = ref()
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(null)
const saveError = ref('')
const isEditing = computed(() => Boolean(formModel.value.id))

const headers = [
    { title: 'Descripción', key: 'descripcion', align: 'start' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

const descripcionRequired = (value) => Boolean(value?.trim()) || 'Obligatorio'

function createNewRecord() {
    return { descripcion: '' }
}

function add() {
    formModel.value = createNewRecord()
    saveError.value = ''
    dialog.value = true
}

function edit(id) {
    const found = datos.value.find((concepto) => concepto.id === id)
    if (!found) return

    formModel.value = { id: found.id, descripcion: found.descripcion }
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
    const { valid } = await form.value.validate()
    if (!valid) return

    const id = formModel.value.id
        || Math.max(0, ...datos.value.map((concepto) => Number(concepto.id) || 0)) + 1
    await saveItem('Concepto', {
        id,
        descripcion: formModel.value.descripcion.trim(),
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
        const detalles = await loadStore('ExpDetalle')
        if (detalles.some((detalle) => detalle.idConcepto === idToDelete.value)) {
            saveError.value = 'No se puede eliminar: el concepto está asociado a una expensa.'
            return
        }

        await deleteItem('Concepto', idToDelete.value)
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
        datos.value = await loadStore('Concepto')
    } catch (err) {
        saveError.value = err.message
    }
}

onMounted(reset)
</script>
