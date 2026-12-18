/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Index from '@/pages/index.vue'
import Administrador from '@/pages/administrador.vue'
import Encargado from '@/pages/encargado.vue'
import Propietario from '@/pages/propietario.vue'
import Proveedor from '@/pages/proveedor.vue'
import Consorcio from '@/pages/consorcio.vue'
import Unidad from '@/pages/unidad.vue'
import Expensa from '@/pages/expensa.vue'
import Liquidacion from '@/pages/liquidacion.vue'
import Rubro from '@/pages/rubro.vue'
import Concepto from '@/pages/concepto.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Index,
    },
    {
      path: '/Administrador',
      component: Administrador,
    },
    {
      path: '/Encargado',
      component: Encargado,
    },
    {
      path: '/Propietario',
      component: Propietario,
    },
    {
      path: '/Proveedor',
      component: Proveedor,
    },
    {
      path: '/Consorcio',
      component: Consorcio,
    },        
    {
      path: '/Unidad',
      component: Unidad,
    },
    {
      path: '/Expensa',
      component: Expensa,
    },
    {
      path: '/Liquidacion',
      component: Liquidacion,
    },
    {
      path: '/Rubro',
      component: Rubro,
    },
    {
      path: '/Concepto',
      component: Concepto,
    },
  ],
})

export default router