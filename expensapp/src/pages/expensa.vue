<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-receipt-text" size="x-small" start></v-icon>
                        Expensas
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nueva" border @click="add"></v-btn>
                </v-toolbar>
            </template>

            <template v-slot:item.unidad="{ item }">
                {{ unidadTitle(item.unidad) }}
            </template>

            <template v-slot:item.liquidacion="{ item }">
                {{ liquidacionTitle(item.liquidacion) }}
            </template>

            <template v-slot:item.total="{ item }">
                {{ formatImporte(totalDetalles(item.detalles)) }}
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

    <v-dialog v-model="dialog" max-width="800">
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nueva'} expensa`"
            :title="`${isEditing ? 'Modificar' : 'Nueva'} expensa`">
            <template v-slot:text>
                <v-form ref="form">
                    <v-row>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model.number="formModel.numero" label="Número" type="number" min="1"
                                :rules="[rules.required, positiveNumberRule]"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model="formModel.fecha" label="Fecha" type="date"
                                :rules="[rules.required]"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-select v-model="formModel.unidad" :items="unidades" :item-title="unidadTitle"
                                return-object label="Unidad" :rules="[rules.required]"></v-select>
                        </v-col>
                        <v-col cols="12">
                            <v-select v-model="formModel.liquidacion" :items="liquidaciones"
                                :item-title="liquidacionTitle" return-object label="Liquidación"
                                :rules="[rules.required]"></v-select>
                        </v-col>
                    </v-row>

                    <v-divider class="my-3"></v-divider>
                    <div class="text-subtitle-1 mb-2">Detalle de conceptos</div>

                    <v-row align="center">
                        <v-col cols="12" sm="6">
                            <v-select v-model="detalleModel.concepto" :items="conceptos" :item-title="conceptoTitle"
                                return-object label="Concepto"></v-select>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model.number="detalleModel.importe" label="Importe" type="number" min="0"
                                step="0.01"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="2">
                            <v-btn block color="primary" prepend-icon="mdi-plus" @click="addDetalle">Agregar</v-btn>
                        </v-col>
                    </v-row>

                    <v-alert v-if="detalleError" class="mb-3" type="error" variant="tonal">
                        {{ detalleError }}
                    </v-alert>

                    <v-table density="compact">
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th class="text-end">Importe</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(detalle, index) in formModel.detalles" :key="detalle.concepto.id">
                                <td>{{ conceptoTitle(detalle.concepto) }}</td>
                                <td class="text-end">{{ formatImporte(detalle.importe) }}</td>
                                <td class="text-end">
                                    <v-icon color="medium-emphasis" icon="mdi-delete" size="small"
                                        @click="removeDetalle(index)"></v-icon>
                                </td>
                            </tr>
                            <tr v-if="!formModel.detalles.length">
                                <td colspan="3" class="text-medium-emphasis">No hay conceptos agregados.</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <th>Total</th>
                                <th class="text-end">{{ formatImporte(totalDetalles(formModel.detalles)) }}</th>
                                <th></th>
                            </tr>
                        </tfoot>
                    </v-table>

                    <v-alert v-if="saveError" class="mt-3" type="error" variant="tonal">
                        No se pudo guardar la expensa: {{ saveError }}
                    </v-alert>

                    <v-divider class="my-3"></v-divider>
                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <v-btn text="Cancelar" variant="plain" @click="dialog = false"></v-btn>
                        <v-btn text="Aceptar" color="success" @click="save"></v-btn>
                    </v-card-actions>
                </v-form>
            </template>
        </v-card>
    </v-dialog>

    <v-dialog v-model="dialogDelete" max-width="400">
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar la expensa y sus detalles?">
            <v-alert v-if="saveError" class="mx-4" type="error" variant="tonal">
                No se pudo eliminar la expensa: {{ saveError }}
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
const { error, getAll, saveExpensa, deleteExpensa } = useIndexedDB('MiAppDB')

const datos = ref([])
const unidades = ref([])
const liquidaciones = ref([])
const conceptos = ref([])
const form = ref()
const formModel = ref(createNewRecord())
const detalleModel = ref(createNewDetalle())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(null)
const detalleError = ref('')
const saveError = ref('')
const isEditing = computed(() => Boolean(formModel.value.id))

const headers = [
    { title: 'Número', key: 'numero', align: 'start' },
    { title: 'Fecha', key: 'fecha', align: 'start' },
    { title: 'Unidad', key: 'unidad', align: 'start' },
    { title: 'Liquidación', key: 'liquidacion', align: 'start' },
    { title: 'Total', key: 'total', align: 'end' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

const positiveNumberRule = (value) => Number(value) > 0 || 'Debe ser un número mayor a cero.'

const totalDetalles = (detalles = []) =>
    detalles.reduce((total, detalle) => total + Number(detalle.importe || 0), 0)

const formatImporte = (importe) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(Number(importe) || 0)

function referenceTitle(item) {
    if (!item) return ''
    return item.nombre
        || item.descripcion
        || item.periodo
        || item.apellido_nombre
        || (item.piso !== undefined || item.depto !== undefined
            ? `Piso ${item.piso ?? '-'} - Depto. ${item.depto ?? '-'}`
            : '')
        || (item.numero !== undefined ? `N° ${item.numero}` : '')
        || `Registro ${item.id}`
}

function unidadTitle(unidad) {
    return referenceTitle(unidad)
}

function liquidacionTitle(liquidacion) {
    return referenceTitle(liquidacion)
}

function conceptoTitle(concepto) {
    return referenceTitle(concepto)
}

function createNewRecord() {
    return {
        numero: null,
        fecha: '',
        unidad: null,
        liquidacion: null,
        detalles: [],
    }
}

function createNewDetalle() {
    return { concepto: null, importe: null }
}

function add() {
    formModel.value = createNewRecord()
    detalleModel.value = createNewDetalle()
    detalleError.value = ''
    saveError.value = ''
    dialog.value = true
}

async function edit(id) {
    const found = datos.value.find((dato) => dato.id === id)
    if (!found) return

    try {
        const detalles = await getAll('ExpDetalle')
        if (!detalles) throw new Error(error.value || 'No se pudieron cargar los detalles.')
        formModel.value = {
            id: found.id,
            numero: found.numero,
            fecha: found.fecha,
            unidad: found.unidad,
            liquidacion: found.liquidacion,
            detalles: detalles
                .filter((detalle) => detalle.idExpensa === id)
                .map((detalle) => ({
                    concepto: detalle.concepto || conceptos.value.find((concepto) => concepto.id === detalle.idConcepto)
                        || { id: detalle.idConcepto },
                    importe: detalle.importe,
                })),
        }
        detalleModel.value = createNewDetalle()
        detalleError.value = ''
        saveError.value = ''
        dialog.value = true
    } catch (err) {
        saveError.value = err.message
    }
}

function remove(id) {
    idToDelete.value = id
    saveError.value = ''
    dialogDelete.value = true
}

async function confirmRemove() {
    try {
        await deleteExpensa(idToDelete.value)
        dialogDelete.value = false
        await reset()
    } catch (err) {
        saveError.value = err.message
    }
}

async function addDetalle() {
    detalleError.value = ''
    if (!detalleModel.value.concepto) {
        detalleError.value = 'Seleccioná un concepto.'
        return
    }
    if (!Number.isFinite(Number(detalleModel.value.importe)) || Number(detalleModel.value.importe) < 0) {
        detalleError.value = 'Ingresá un importe válido igual o mayor a cero.'
        return
    }
    if (formModel.value.detalles.some((detalle) => detalle.concepto.id === detalleModel.value.concepto.id)) {
        detalleError.value = 'Ese concepto ya fue agregado a la expensa.'
        return
    }

    formModel.value.detalles.push({
        concepto: detalleModel.value.concepto,
        importe: Number(detalleModel.value.importe),
    })
    detalleModel.value = createNewDetalle()
}

function removeDetalle(index) {
    formModel.value.detalles.splice(index, 1)
}

async function save() {
    saveError.value = ''
    const { valid } = await form.value.validate()
    if (!valid) return

    try {
        const id = formModel.value.id || Math.max(0, ...datos.value.map((dato) => Number(dato.id) || 0)) + 1
        const numero = formModel.value.id
            ? Number(formModel.value.numero)
            : Math.max(0, ...datos.value.map((dato) => Number(dato.numero) || 0)) + 1
        const expensa = {
            id,
            numero,
            fecha: formModel.value.fecha,
            idUnidad: formModel.value.unidad.id,
            unidad: formModel.value.unidad,
            idLiquidacion: formModel.value.liquidacion.id,
            liquidacion: formModel.value.liquidacion,
        }
        const detalles = formModel.value.detalles.map((detalle) => ({
            idExpensa: id,
            idConcepto: detalle.concepto.id,
            concepto: detalle.concepto,
            importe: Number(detalle.importe),
        }))

        await saveExpensa(expensa, detalles)
        dialog.value = false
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
        const [expensas, unidadesDB, liquidacionesDB, conceptosDB, detalles] = await Promise.all([
            loadStore('Expensa'),
            loadStore('Unidad'),
            loadStore('Liquidacion'),
            loadStore('Concepto'),
            loadStore('ExpDetalle'),
        ])
        unidades.value = unidadesDB
        liquidaciones.value = liquidacionesDB
        conceptos.value = conceptosDB

        datos.value = expensas.map((expensa) => ({
            ...expensa,
            detalles: detalles.filter((detalle) => detalle.idExpensa === expensa.id),
        }))
    } catch (err) {
        saveError.value = err.message
    }
}

onMounted(reset)
</script>
