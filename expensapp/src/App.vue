<template>
  <v-card>
    <v-layout>
      <v-app-bar color="primary">
        <v-app-bar-nav-icon variant="text" @click.stop="drawer = !drawer"></v-app-bar-nav-icon>

        <v-toolbar-title>Title</v-toolbar-title>

        <template v-if="$vuetify.display.mdAndUp">
          <v-btn icon="mdi-magnify" variant="text"></v-btn>

          <v-btn icon="mdi-filter" variant="text"></v-btn>
        </template>

        <v-btn icon="mdi-dots-vertical" variant="text"></v-btn>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer" temporary>
        <v-list :lines="false" density="compact" nav>
          <v-list-item v-for="[text, icon, link] in links" :key="icon" :to="link" link>
            <template v-slot:prepend v-if="text != 'Divider'">
              <v-icon :icon="icon"></v-icon>
            </template>

            <v-list-item-title v-text="text" v-if="text != 'Divider'"></v-list-item-title>

            <v-divider v-if="text == 'Divider'"></v-divider>

          </v-list-item>

        </v-list>
      </v-navigation-drawer>

      <v-main>
        <router-view />
      </v-main>
    </v-layout>
  </v-card>
</template>

<script setup>
import { ref, watch } from 'vue'

const links = ref([
  ["Inicio", "mdi-home", "/"],
  ["Administrador", "mdi-account-tie", "/Administrador"],
  ["Encargado", "mdi-account-star", "/Encargado"],
  ["Propietario", "mdi-home-account", "/Propietario"],
  ["Proveedor", "mdi-truck", `/Proveedor`],
  ["Consorcio", "mdi-office-building", `/Consorcio`],
  ["Unidades", "mdi-key", `/Unidad`],
  ["Expensas", "mdi-receipt-text", `/Expensa`],
  ["Liquidaciones", "mdi-file-document-edit", `/Liquidacion`],
  ["Rubros", "mdi-format-list-bulleted", `/Rubro`],
  ["Conceptos", "mdi-format-list-text", `/Concepto`],
  // ["Configuracion", "mdi-cog", "/Configuracion"],
])

const drawer = ref(false)
const group = ref(null)

watch(group, () => {
  drawer.value = false
})
</script>
