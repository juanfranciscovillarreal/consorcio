<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-home-account" size="x-small" start></v-icon>
                        Propietario
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nuevo" border @click="add"></v-btn>
                </v-toolbar>
            </template>

            <template v-slot:item.title="{ value }">
                <v-chip :text="value" border="thin opacity-25" prepend-icon="mdi-book" label>
                    <template v-slot:prepend>
                        <v-icon color="medium-emphasis"></v-icon>
                    </template>
                </v-chip>
            </template>

            <template v-slot:item.actions="{ item }">
                <div class="d-flex ga-2 justify-end">
                    <v-icon color="medium-emphasis" icon="mdi-pencil" size="small" @click="edit(item.id)"></v-icon>

                    <v-icon color="medium-emphasis" icon="mdi-delete" size="small" @click="remove(item.id)"></v-icon>
                </div>
            </template>

            <template v-slot:no-data>
                <v-btn prepend-icon="mdi-backup-restore" rounded="lg" text="Reset data" variant="text" border
                    @click="reset"></v-btn>
            </template>
        </v-data-table>
    </v-sheet>

    <!--Dialog New / Edit-->
    <v-dialog v-model="dialog" max-width="70%">
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nuevo'} propietario`"
            :title="`${isEditing ? 'Modificar' : 'Nuevo'}`">

            <template v-slot:text>
                <v-form ref="form">
                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.apellido" :counter="20" label="Apellido"
                                :rules="[rules.required, rules.max20]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.nombre" :counter="20" label="Nombre"
                                :rules="[rules.required, rules.max20]">
                            </v-text-field>
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.calle" :counter="20" label="Calle" :rules="[rules.max20]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.numero" :counter="5" label="Número" :rules="[rules.max5]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.piso" :counter="2" label="Piso" :rules="[rules.max2]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.depto" :counter="2" label="Depto." :rules="[rules.max2]">
                            </v-text-field>
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.dni" :counter="8" label="Dni" :rules="[rules.max8]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.telefono" :counter="20" label="Teléfono" :rules="[rules.max20]">
                            </v-text-field>
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="12">
                            <v-text-field v-model="formModel.correo" label="Correo">
                            </v-text-field>
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.cuit" :counter="12" label="C.U.I.T.">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.registro" :counter="20" label="Registro">
                            </v-text-field>
                        </v-col>
                    </v-row>

                    <v-divider></v-divider>

                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <v-btn text="Cancelar" variant="plain" @click="dialog = false"></v-btn>

                        <v-btn text="Aceptar" @click="save" color="success"></v-btn>
                    </v-card-actions>

                </v-form>
            </template>

        </v-card>
    </v-dialog>

    <!--Dialog Delete-->
    <v-dialog v-model="dialogDelete" max-width="30%">
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar al propietario?">

            <v-divider></v-divider>

            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn text="Cancelar" variant="plain" @click="dialogDelete = false"></v-btn>

                <v-btn text="Aceptar" @click="confirmRemove" color="success"></v-btn>
            </v-card-actions>

        </v-card>
    </v-dialog>

</template>

<script setup>
import { ref, shallowRef, onMounted, toRef, watch } from 'vue';
import { useIndexedDB } from '@/composables/indexedDb'
import { useReglas } from "@/composables/reglas";

const { rules } = useReglas();
const { isLoading, saveItem, deleteItem, getAll } = useIndexedDB('MiAppDB')
const datos = ref([])
const form = ref()
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(0)
const isEditing = toRef(() => !!formModel.value.id)
const headers = [
    { title: 'Apellido', key: 'apellido', align: 'start' },
    { title: 'Nombre', key: 'nombre' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

onMounted(() => {
    reset()
})

function createNewRecord() {
    return {
        apellido: '',
        nombre: '',
        cuit: '',
        calle: '',
        numero: '',
        piso: '',
        depto: '',
        dni: '',
        telefono: '',
        correo: '',
        registro: '',
    }
}

function add() {
    formModel.value = createNewRecord()
    dialog.value = true
}

function edit(id) {
    const found = datos.value.find(dato => dato.id === id)

    formModel.value = {
        id: found.id,
        apellido: found.apellido,
        nombre: found.nombre,
        cuit: found.cuit,
        calle: found.calle,
        numero: found.numero,
        piso: found.piso,
        depto: found.depto,
        dni: found.dni,
        telefono: found.telefono,
        correo: found.correo,
        registro: found.registro,
    }

    dialog.value = true
}

const remove = (id) => {
    idToDelete.value = id;
    dialogDelete.value = true
}

const confirmRemove = async () => {
    dialogDelete.value = false
    await deleteItem('Propietario', idToDelete.value);
    reset();
}

const save = async () => {
    const { valid } = await form.value.validate()
    if (!valid) {
        return;
    }

    if (isEditing.value) {
        const index = datos.value.findIndex(dato => dato.id === formModel.value.id)
        datos.value[index] = formModel.value
    } else {
        formModel.value.id = datos.value.length + 1
    }

    await saveItem(
        'Propietario', // Nombre de la tabla
        {
            id: formModel.value.id,
            apellido: formModel.value.apellido,
            nombre: formModel.value.nombre,
            cuit: formModel.value.cuit,
            calle: formModel.value.calle,
            numero: formModel.value.numero,
            piso: formModel.value.piso,
            depto: formModel.value.depto,
            dni: formModel.value.dni,
            telefono: formModel.value.telefono,
            correo: formModel.value.correo,
            registro: formModel.value.registro,
            apellido_nombre: `${formModel.value.apellido}, ${formModel.value.nombre}`,
        }
    )

    reset();
    dialog.value = false
}

const reset = async () => {
    dialog.value = false
    formModel.value = createNewRecord()

    datos.value = await getAll('Propietario');
}

</script>
