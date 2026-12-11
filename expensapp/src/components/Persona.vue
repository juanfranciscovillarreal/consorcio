<template>
    <v-container class="mt-6">
        <v-app-bar color="blue-lighten-5" density="compact">
            <v-app-bar-title>{{ props.titulo }}</v-app-bar-title>
        </v-app-bar>

        <v-sheet class="mx-auto">

            <v-form ref="form">

                <v-row>
                    <v-col cols="12" md="4">
                        <v-text-field v-model="apellido" :counter="20" 
                            label="Apellido">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="nombre" :counter="20" 
                            label="Nombre">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="cuit" :counter="12" label="C.U.I.T.">
                        </v-text-field>
                    </v-col>
                    <!-- </v-row>

                <v-row> -->
                    <v-col cols="12" md="4">
                        <v-text-field v-model="calle" :counter="20" label="Calle">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="numero" :counter="5" label="Número">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="piso" :counter="2" label="Piso">
                        </v-text-field>
                    </v-col>
                    <!-- </v-row>
                
                <v-row> -->
                    <v-col cols="12" md="4">
                        <v-text-field v-model="depto" :counter="2" label="Depto.">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="dni" :counter="8" label="Dni">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4">
                        <v-text-field v-model="telefono" :counter="20" label="Teléfono">
                        </v-text-field>
                    </v-col>
                    <!-- </v-row>
                
                <v-row> -->
                    <v-col cols="12" md="4">
                        <v-text-field v-model="correo" :counter="20" label="Correo">
                        </v-text-field>
                    </v-col>

                    <v-col cols="12" md="4" v-if="esAdministrador()">
                        <v-text-field v-model="registro" :counter="20" label="Registro">
                        </v-text-field>
                    </v-col>
                </v-row>


                <div class="d-flex flex-column">
                    <v-btn class="mt-4" color="success" block @click="crear">
                        Validate
                    </v-btn>
                </div>
            </v-form>
        </v-sheet>

    </v-container>
</template>

<script setup>
import { ref, shallowRef, onMounted, toRef, watch } from 'vue';
import { useIndexedDB } from '@/composables/indexedDb'

const { isLoading, saveItem, deleteItem } = useIndexedDB('MiAppDB')
const nuevaTarea = ref('')

// Composables
import { useReglas } from "@/composables/reglas";
const { rules } = useReglas();

const form = ref()
const apellido = ref('')
const nombre = ref('')
const cuit = ref('')
const calle = ref('')
const numero = ref('')
const piso = ref('')
const depto = ref('')
const dni = ref('')
const telefono = ref('')
const correo = ref('')
const registro = ref('')

const props = defineProps({
    titulo: {
        type: String,
        default: 'Título'
    },
    // recordCategoria: {
    //     type: Object,
    //     default: () => ({ id: '', nombre: '', foto: imgUrl }),
    // }
})

const crear = async () => {
    const { valid } = await form.value.validate()

    if (valid) {
        await saveItem(
            props.titulo, // Nombre de la tabla
            {
                apellido: apellido.value,
                nombre: nombre.value,
                cuit: cuit.value,
                calle: calle.value,
                numero: numero.value,
                piso: piso.value,
                depto: depto.value,
                dni: dni.value,
                telefono: telefono.value,
                correo: correo.value,
                registro: registro.value
            }
        )
    }
}

function esPersonaFisica() {
    return props.titulo == 'Administrador' ||
        props.titulo == 'Encargado' ||
        props.titulo == 'Propietario' ||
        props.titulo == 'Proveedor';
}

function esAdministrador() {
    return props.titulo == 'Administrador';
}
</script>