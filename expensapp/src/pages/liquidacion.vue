<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-file-document-edit" size="x-small" start></v-icon>
                        Liquidaciones
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nueva" border @click="add"></v-btn>
                </v-toolbar>
            </template>

            <template v-slot:item.mes="{ item }">
                {{ mesTitle(item.mes) }}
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

    <v-dialog v-model="dialog" max-width="850">
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nueva'} liquidación`"
            :title="`${isEditing ? 'Modificar' : 'Nueva'} liquidación`">
            <template v-slot:text>
                <v-form ref="form">
                    <v-row>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model.number="formModel.numero" label="Número" type="number" min="1"
                                :rules="[rules.required, positiveIntegerRule]"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model.number="formModel.mes" label="Mes" type="number" min="1" max="12"
                                :rules="[rules.required, monthRule]"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-text-field v-model.number="formModel.anio" label="Año" type="number" min="1" max="9999"
                                :rules="[rules.required, yearRule]"></v-text-field>
                        </v-col>
                    </v-row>

                    <v-divider class="my-3"></v-divider>
                    <div class="text-subtitle-1 mb-2">Detalle de rubros</div>

                    <v-row align="center">
                        <v-col cols="12" sm="5">
                            <v-select v-model="detalleModel.rubro" :items="rubros" :item-title="rubroTitle"
                                return-object label="Rubro"></v-select>
                        </v-col>
                        <v-col cols="12" sm="4">
                            <v-select v-model="detalleModel.subrubro" :items="rubros" :item-title="rubroTitle"
                                return-object clearable label="Subrubro (opcional)"></v-select>
                        </v-col>
                        <v-col cols="12" sm="2">
                            <v-text-field v-model.number="detalleModel.importe" label="Importe" type="number"
                                step="0.01"></v-text-field>
                        </v-col>
                        <v-col cols="12" sm="1">
                            <v-btn block icon="mdi-plus" color="primary" aria-label="Agregar rubro"
                                @click="addDetalle"></v-btn>
                        </v-col>
                    </v-row>

                    <v-alert v-if="detalleError" class="mb-3" type="error" variant="tonal">
                        {{ detalleError }}
                    </v-alert>

                    <v-table density="compact">
                        <thead>
                            <tr>
                                <th>Rubro</th>
                                <th>Subrubro</th>
                                <th class="text-end">Importe</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(detalle, index) in formModel.detalles" :key="detalle.id || index">
                                <td>{{ rubroTitle(detalle.rubro) }}</td>
                                <td>{{ detalle.subrubro ? rubroTitle(detalle.subrubro) : '—' }}</td>
                                <td class="text-end">{{ formatImporte(detalle.importe) }}</td>
                                <td class="text-end">
                                    <v-icon color="medium-emphasis" icon="mdi-delete" size="small"
                                        @click="removeDetalle(index)"></v-icon>
                                </td>
                            </tr>
                            <tr v-if="!formModel.detalles.length">
                                <td colspan="4" class="text-medium-emphasis">No hay rubros agregados.</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colspan="2">Total</th>
                                <th class="text-end">{{ formatImporte(totalDetalles(formModel.detalles)) }}</th>
                                <th></th>
                            </tr>
                        </tfoot>
                    </v-table>

                    <v-alert v-if="saveError" class="mt-3" type="error" variant="tonal">
                        No se pudo guardar la liquidación: {{ saveError }}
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
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar la liquidación y sus detalles?">
            <v-alert v-if="saveError" class="mx-4" type="error" variant="tonal">
                No se pudo eliminar la liquidación: {{ saveError }}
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
const { error, getAll, saveLiquidacion, deleteLiquidacion } = useIndexedDB('MiAppDB')

const datos = ref([])
const rubros = ref([])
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
    { title: 'Mes', key: 'mes', align: 'start' },
    { title: 'Año', key: 'anio', align: 'start' },
    { title: 'Total', key: 'total', align: 'end' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

const positiveIntegerRule = (value) =>
    (Number.isInteger(Number(value)) && Number(value) > 0) || 'Ingresá un número entero mayor a cero.'
const monthRule = (value) =>
    (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 12)
    || 'Ingresá un mes entero entre 1 y 12.'
const yearRule = (value) => (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 9999)
    || 'Ingresá un año válido.'

const totalDetalles = (detalles = []) =>
    detalles.reduce((total, detalle) => total + Number(detalle.importe || 0), 0)

const formatImporte = (importe) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(Number(importe) || 0)

function mesTitle(mes) {
    const numeroMes = Number(mes)
    if (!Number.isInteger(numeroMes) || numeroMes < 1 || numeroMes > 12) return mes
    return new Intl.DateTimeFormat('es-AR', { month: 'long' }).format(new Date(2000, numeroMes - 1, 1))
}

function rubroTitle(rubro) {
    if (!rubro) return ''
    return rubro.nombre || rubro.descripcion || rubro.titulo || `Rubro ${rubro.id}`
}

function createNewRecord() {
    return {
        numero: null,
        mes: null,
        anio: null,
        detalles: [],
    }
}

function createNewDetalle() {
    return { rubro: null, subrubro: null, importe: null }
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
        const detalles = await loadStore('LiqDetalle')
        formModel.value = {
            id: found.id,
            numero: found.numero,
            mes: found.mes,
            anio: found.anio,
            detalles: detalles
                .filter((detalle) => detalle.idLiquidacion === id)
                .map((detalle) => ({
                    id: detalle.id,
                    rubro: detalle.rubro || rubros.value.find((rubro) => rubro.id === detalle.idRubro)
                        || { id: detalle.idRubro },
                    subrubro: detalle.subrubro
                        || rubros.value.find((rubro) => rubro.id === detalle.idSubRubro)
                        || (detalle.idSubRubro == null ? null : { id: detalle.idSubRubro }),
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
        await deleteLiquidacion(idToDelete.value)
        dialogDelete.value = false
        await reset()
    } catch (err) {
        saveError.value = err.message
    }
}

function addDetalle() {
    detalleError.value = ''
    const importe = detalleModel.value.importe
    if (!detalleModel.value.rubro) {
        detalleError.value = 'Seleccioná un rubro.'
        return
    }
    if (importe === null || importe === '' || !Number.isFinite(Number(importe))) {
        detalleError.value = 'Ingresá un importe válido.'
        return
    }

    formModel.value.detalles.push({
        rubro: detalleModel.value.rubro,
        subrubro: detalleModel.value.subrubro,
        importe: Number(importe),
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
        const liquidacion = {
            id,
            numero: Number(formModel.value.numero),
            mes: Number(formModel.value.mes),
            anio: Number(formModel.value.anio),
        }
        const detalles = formModel.value.detalles.map((detalle) => ({
            idLiquidacion: id,
            idRubro: detalle.rubro.id,
            idSubRubro: detalle.subrubro?.id ?? null,
            rubro: detalle.rubro,
            subrubro: detalle.subrubro,
            importe: Number(detalle.importe),
        }))

        await saveLiquidacion(liquidacion, detalles)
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
        const [liquidaciones, rubrosDB, detalles] = await Promise.all([
            loadStore('Liquidacion'),
            loadStore('Rubro'),
            loadStore('LiqDetalle'),
        ])
        rubros.value = rubrosDB
        datos.value = liquidaciones.map((liquidacion) => ({
            ...liquidacion,
            detalles: detalles.filter((detalle) => detalle.idLiquidacion === liquidacion.id),
        }))
    } catch (err) {
        saveError.value = err.message
    }
}

onMounted(reset)
</script>
