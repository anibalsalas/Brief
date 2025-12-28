import { z } from 'zod';

/**
 * Zod schema describing the structure of the discovery brief form.
 *
 * The form is organised into eight sections (s1 through s8) which mirror the
 * sections from the Word document provided by the client. Each field is
 * validated for presence and, where appropriate, restricted to specific
 * options. Additional information such as submission timestamp is captured
 * in the optional meta property.
 */
export const briefSchema = z.object({
  meta: z
    .object({
      submittedAt: z.string().optional(),
      source: z.string().optional(),
    })
    .optional(),

  s1: z.object({
    problema: z.string().min(1, 'Requerido'),
    paraQuien: z.string().min(1, 'Requerido'),
    comoSeResuelveHoy: z.string().min(1, 'Requerido'),
    primeraVersionQueHara: z.string().min(1, 'Requerido'),
    queDueleMas: z.string().min(1, 'Requerido'),
    objetivoNegocio: z.string().min(1, 'Requerido'),
    exito90Dias: z.string().min(1, 'Requerido'),
    ciudadZona: z.string().min(1, 'Requerido'),
  }),

  s2: z.object({
    tiposUsuarios: z.string().min(1, 'Requerido'),
    top3UsuarioPrincipal: z.string().min(1, 'Requerido'),
    top3SegundoUsuario: z.string().min(1, 'Requerido'),
    aprobacionManual: z.enum(['SI', 'NO', 'N/A']),
    flujoViaje: z.string().min(1, 'Requerido'),
    asignacionConductor: z.string().min(1, 'Requerido'),
    pasajeroEligeConductor: z.enum(['SI', 'NO', 'N/A']),
    cancelacionPenalidad: z.string().min(1, 'Requerido'),
    tiempoAceptarSolicitud: z.string().min(1, 'Requerido'),
  }),

  s3: z.object({
    historias: z
      .array(z.object({ texto: z.string().min(1, 'Requerido') }))
      .min(3, 'Mínimo 3 historias')
      .max(5, 'Máximo 5 historias'),
  }),

  s4: z.object({
    quienPrestaServicio: z.string().min(1, 'Requerido'),
    registroProveedores: z.string().min(1, 'Requerido'),
    atiendeSolicitudPasoAPaso: z.string().min(1, 'Requerido'),
    cancelacionNoCumple: z.string().min(1, 'Requerido'),
    soporteUsuarioHorario: z.string().min(1, 'Requerido'),
    formaCobro: z.string().min(1, 'Requerido'),
    comision: z.string().min(1, 'Requerido'),
    riesgosCriticos: z.string().min(1, 'Requerido'),

    registroConductor: z.string().min(1, 'Requerido'),
    docsConductor: z.string().min(1, 'Requerido'),
    validacionConductor: z.string().min(1, 'Requerido'),
    soporteReclamos: z.string().min(1, 'Requerido'),
    quienRespondeHorario: z.string().min(1, 'Requerido'),
    seguridadMinima: z.string().min(1, 'Requerido'),
  }),

  s5: z.object({
    funciones: z
      .array(
        z.object({
          idea: z.string().min(1, 'Requerido'),
          prioridad: z.enum(['Must', 'Should', 'Could']),
          notas: z.string().optional().default(''),
        })
      )
      .min(1, 'Agrega al menos 1 función'),
  }),

  s6: z
    .object({
      nombreApp: z.string().min(1, 'Requerido'),
      logoColores: z.string().min(1, 'Requerido'),
      referencias: z
        .array(z.object({ texto: z.string().min(1, 'Requerido') }))
        .length(3, 'Son 3 referencias'),
      noGusta: z
        .array(z.object({ texto: z.string().min(1, 'Requerido') }))
        .length(3, 'Son 3 cosas'),
      idiomas: z.array(z.enum(['Español', 'Inglés', 'Otro'])).min(
        1,
        'Selecciona al menos 1 idioma'
      ),
      otroIdioma: z.string().optional(),
    })
    .refine(
      (v) => !v.idiomas.includes('Otro') || (v.otroIdioma && v.otroIdioma.trim().length > 0),
      {
        message: 'Especifica el otro idioma',
        path: ['otroIdioma'],
      }
    ),

  s7: z.object({
    restriccionPrincipal: z.string().min(1, 'Requerido'),
    integraciones: z.string().min(1, 'Requerido'),
    publicacion: z.enum([
      'Solo piloto interno',
      'Play Store',
      'App Store',
      'Ambas tiendas',
    ]),
    politicasTerminos: z.string().min(1, 'Requerido'),
    datosSensiblesPrivacidad: z.string().min(1, 'Requerido'),
  }),

  s8: z.object({
    aprobacionNombreCargo: z.string().min(1, 'Requerido'),
    aprobacionFecha: z.string().min(1, 'Requerido'),
    firma: z.string().optional(),
  }),
});

export type BriefForm = z.infer<typeof briefSchema>;