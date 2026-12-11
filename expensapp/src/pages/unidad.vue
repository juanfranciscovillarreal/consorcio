<template>
    <v-sheet border rounded>
        <v-data-table :headers="headers" :hide-default-footer="datos.length < 11" :items="datos">
            <template v-slot:top>
                <v-toolbar flat>
                    <v-toolbar-title>
                        <v-icon color="medium-emphasis" icon="mdi-home-account" size="x-small" start></v-icon>
                        Unidad
                    </v-toolbar-title>

                    <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Nueva" border @click="add"></v-btn>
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
        <v-card :subtitle="`${isEditing ? 'Modificar' : 'Nueva'} unidad`"
            :title="`${isEditing ? 'Modificar' : 'Nueva'}`">

            <template v-slot:text>
                <v-form ref="form">
                    <v-row>
                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.piso" :counter="2" label="Piso" :rules="[rules.max2]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.depto" :counter="2" label="Depto." :rules="[rules.max2]">
                            </v-text-field>
                        </v-col>

                        <v-col cols="12" md="2">
                            <v-text-field v-model="formModel.porcentaje" :counter="2" label="Porcentaje" :rules="[rules.max2]">
                            </v-text-field>
                        </v-col>                        
                    </v-row>

                    <v-row>

                        <v-col cols="12" md="12">
                            <v-combobox 
                                v-model="formModel.propietario" 
                                :items="propietarios" 
                                :item-title="apellido_nombre"
                                item-value="id" 
                                return-object 
                                label="Propietario" 
                            />                                   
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
        <v-card title="Eliminar" subtitle="¿Está seguro de eliminar la unidad?">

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
const propietario = ref(null)
const propietarios = ref([])
const form = ref()
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const dialogDelete = shallowRef(false)
const idToDelete = ref(0)
const isEditing = toRef(() => !!formModel.value.id)
const headers = [
    { title: 'Piso', key: 'piso', align: 'start' },
    { title: 'Depto.', key: 'depto', align: 'start' },
    { title: 'Porcentaje', key: 'porcentaje', align: 'start' },
    {
        title: 'Propietario',
        key: 'propietario',
        align: 'start',
        //value: item => `${item.propietario.nombre} ${item.propietario.apellido}`,
        value: 'apellido_nombre'
    },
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
        piso: '',
        depto: '',
        porcentaje: '',
        propietario: '',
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
        piso: found.piso,
        depto: found.depto,
        porcentaje: found.porcentaje,
        //propietario: found.propietario.apellido + ', ' + found.propietario.nombre,
        propietario: apellido_nombre
    }

    dialog.value = true
}

const remove = (id) => {
    idToDelete.value = id;
    dialogDelete.value = true
}

const confirmRemove = async () => {
    dialogDelete.value = false
    await deleteItem('Unidad', idToDelete.value);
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
        'Unidad', // Nombre de la tabla
        {
            id: formModel.value.id,
            piso: formModel.value.piso,
            depto: formModel.value.depto,
            porcentaje: formModel.value.porcentaje,
            // propietario: { id: formModel.value.propietario.id, 
            //                  nombre: formModel.value.propietario.nombre,
            //                 apellido: formModel.value.propietario.apellido }
            propietario: formModel.value.apellido_nombre
        }
    )

    reset();
    dialog.value = false
}

const reset = async () => {
    dialog.value = false
    formModel.value = createNewRecord()

    propietarios.value = await getAll('Propietario');
    datos.value = await getAll('Unidad');
}

</script>
