<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-home-account" size="x-small" start></v-icon>
                        Consorcio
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
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nuevo'} consorcio`"
            :title="`${isEditing ? 'Modificar' : 'Nuevo'}`">

            <template v-slot:text>
                <v-form ref="form">
                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formModel.nombre" :counter="50" label="Nombre"
                                :rules="[rules.required, rules.max50]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-combobox 
                                v-model="formModel.administrador" 
                                :items="administradores" 
                                item-title="nombre"
                                item-value="id" 
                                return-object 
                                label="Administrador" 
                            />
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
                            <v-text-field v-model="formModel.localidad" :counter="20" label="Localidad">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.cuit" :counter="12" label="C.U.I.T.">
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
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar al consorcio?">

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
const administrador = ref(null)
const administradores = ref([])
const form = ref()
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(0)
const isEditing = toRef(() => !!formModel.value.id)
const headers = [
    { title: 'Nombre', key: 'nombre', align: 'start' },
    { title: 'Calle', key: 'calle', align: 'start' },
    { title: 'Numero', key: 'numero', align: 'start' },
    { title: 'Localidad', key: 'localidad', align: 'start' },
    { title: 'CUIT', key: 'cuit', align: 'start' },
    { title: '', key: 'actions', align: 'end', sortable: false },
]

onMounted(() => {
    reset()
})

// function getApellidoNombre(model){
//     return `${model.apellido}, ${model.nombre}`;
// }

function createNewRecord() {
    return {
        nombre: '',
        calle: '',
        numero: '',
        cuit: '',
        localidad: '',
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
        nombre: found.nombre,
        calle: found.calle,
        numero: found.numero,
        cuit: found.cuit,
        localidad: found.localidad,
        administrador: found.administrador
    }

    dialog.value = true
}

const remove = (id) => {
    idToDelete.value = id;
    dialogDelete.value = true
}

const confirmRemove = async () => {
    dialogDelete.value = false
    await deleteItem('Consorcio', idToDelete.value);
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
        'Consorcio', // Nombre de la tabla
        {
            id: formModel.value.id,
            nombre: formModel.value.nombre,
            calle: formModel.value.calle,
            numero: formModel.value.numero,
            cuit: formModel.value.cuit,
            localidad: formModel.value.localidad,
            administrador: { id: formModel.value.administrador.id, 
                             nombre: formModel.value.administrador.nombre }
        }
    )

    reset();
    dialog.value = false
}

const reset = async () => {
    dialog.value = false
    formModel.value = createNewRecord()

    administradores.value = await getAll('Administrador');
    datos.value = await getAll('Consorcio');
}

</script>
