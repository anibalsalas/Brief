"use client";

import React, { useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { briefSchema, type BriefForm } from './schema';
import { motion } from 'framer-motion';

// UI primitives imported from shadcn/ui. These components are not provided in
// this template—run `npx shadcn@latest init` followed by
// `npx shadcn@latest add button input textarea card badge separator ...` in
// your own environment to scaffold them. Alternatively you can replace these
// imports with your own tailwind-styled components.
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Constants for storing the draft locally. If you modify the schema
// significantly, bump this version key to avoid loading stale drafts.
const DRAFT_KEY = 'discovery_brief_draft_v1';

// Define default values for the form. These values reflect sensible
// placeholders for the discovery questions and will be overwritten when
// loading drafts.
const defaultValues: BriefForm = {
  s1: {
    problema: '',
    paraQuien: '',
    comoSeResuelveHoy: '',
    primeraVersionQueHara: '',
    queDueleMas: '',
    objetivoNegocio: '',
    exito90Dias: '',
    ciudadZona: '',
  },
  s2: {
    tiposUsuarios: 'pasajero, conductor, admin, soporte',
    top3UsuarioPrincipal: '',
    top3SegundoUsuario: '',
    aprobacionManual: 'N/A',
    flujoViaje: 'pedir → asignar → aceptar → llegar → iniciar → finalizar → calificar',
    asignacionConductor: '',
    pasajeroEligeConductor: 'N/A',
    cancelacionPenalidad: '',
    tiempoAceptarSolicitud: '',
  },
  s3: { historias: [{ texto: '' }, { texto: '' }, { texto: '' }] },
  s4: {
    quienPrestaServicio: '',
    registroProveedores: '',
    atiendeSolicitudPasoAPaso: '',
    cancelacionNoCumple: '',
    soporteUsuarioHorario: '',
    formaCobro: '',
    comision: '',
    riesgosCriticos: '',
    registroConductor: '',
    docsConductor: '',
    validacionConductor: '',
    soporteReclamos: '',
    quienRespondeHorario: '',
    seguridadMinima: '',
  },
  s5: {
    funciones: [
      {
        idea: '',
        prioridad: 'Must',
        notas: '',
      },
    ],
  },
  s6: {
    nombreApp: '',
    logoColores: '',
    referencias: [{ texto: '' }, { texto: '' }, { texto: '' }],
    noGusta: [{ texto: '' }, { texto: '' }, { texto: '' }],
    idiomas: ['Español'],
    otroIdioma: '',
  },
  s7: {
    restriccionPrincipal: '',
    integraciones: '',
    publicacion: 'Solo piloto interno',
    politicasTerminos: '',
    datosSensiblesPrivacidad: '',
  },
  s8: {
    aprobacionNombreCargo: '',
    aprobacionFecha: '',
    firma: '',
  },
};

export default function DiscoveryBriefForm() {
  const { toast } = useToast();
  const form = useForm<BriefForm>({
    resolver: zodResolver(briefSchema),
    defaultValues,
    mode: 'onChange',
  });

  const { control, register, handleSubmit, watch, setValue, reset, formState } =
    form;
  const historiasFA = useFieldArray({ control, name: 's3.historias' });
  const funcionesFA = useFieldArray({ control, name: 's5.funciones' });

  // Persist drafts to localStorage on every change
  useEffect(() => {
    const sub = watch((v) => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(v));
      } catch (err) {
        // ignore write errors (storage full / disabled)
      }
    });
    return () => sub.unsubscribe();
  }, [watch]);

  // On mount: attempt to restore a previously saved draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      reset({ ...defaultValues, ...parsed });
    } catch (err) {
      // ignore parse errors
    }
  }, [reset]);

  // Compute a crude progress percentage based on validation state
  const progress = useMemo(() => {
    const errorCount = Object.keys(formState.errors).length;
    if (formState.isValid) return 100;
    // Provide a heuristic rather than exact field weighting. Starting at 60% so
    // the progress bar doesn’t look empty before any validation happens.
    return errorCount === 0 ? 60 : Math.max(10, 60 - errorCount * 3);
  }, [formState.errors, formState.isValid]);

  async function onSubmit(values: BriefForm) {
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error('No se pudo guardar');
      localStorage.removeItem(DRAFT_KEY);
      toast({
        title: 'Listo ✅',
        description: 'Respuestas guardadas en Google Sheets.',
      });
      reset(defaultValues);
    } catch (e: any) {
      toast({
        title: 'Error',
        description: e?.message ?? 'Ocurrió un error',
        variant: 'destructive',
      });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-4 md:p-8"
    >
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">
            Discovery Brief — MVP
          </CardTitle>
          <div className="mt-3">
            <Progress value={progress} />
            <p className="text-sm text-muted-foreground mt-2">
              Progreso aproximado: {progress}%
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Accordion
              type="single"
              collapsible
              defaultValue="s1"
              className="w-full"
            >
              {/* Sección 1 */}
              <AccordionItem value="s1">
                <AccordionTrigger>
                  1. Problema, objetivo y éxito
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="En una frase: ¿qué problema quieres resolver?"
                    error={formState.errors.s1?.problema?.message}
                  >
                    <Textarea
                      {...register('s1.problema')}
                      placeholder="Ej: Reducir tiempos de asignación y mejorar control..."
                    />
                  </Field>
                  <Field
                    label="¿Para quién es el app?"
                    error={formState.errors.s1?.paraQuien?.message}
                  >
                    <Input
                      {...register('s1.paraQuien')}
                      placeholder="Ej: pasajeros urbanos en Lima..."
                    />
                  </Field>
                  <Field
                    label="¿Cómo se resuelve hoy sin el app?"
                    error={formState.errors.s1?.comoSeResuelveHoy?.message}
                  >
                    <Textarea
                      {...register('s1.comoSeResuelveHoy')}
                      placeholder="Ej: WhatsApp + llamadas..."
                    />
                  </Field>
                  <Field
                    label="¿Qué hará el APP en la primera versión?"
                    error={formState.errors.s1?.primeraVersionQueHara?.message}
                  >
                    <Textarea {...register('s1.primeraVersionQueHara')} />
                  </Field>
                  <Field
                    label="¿Qué duele más hoy?"
                    error={formState.errors.s1?.queDueleMas?.message}
                  >
                    <Input
                      {...register('s1.queDueleMas')}
                      placeholder="tiempo / costo / seguridad / control..."
                    />
                  </Field>
                  <Field
                    label="Objetivo de negocio"
                    error={formState.errors.s1?.objetivoNegocio?.message}
                  >
                    <Input {...register('s1.objetivoNegocio')} />
                  </Field>
                  <Field
                    label="Éxito en 90 días (2–3 métricas)"
                    error={formState.errors.s1?.exito90Dias?.message}
                  >
                    <Textarea
                      {...register('s1.exito90Dias')}
                      placeholder="Ej: # viajes/día, % cancelación, tiempo promedio..."
                    />
                  </Field>
                  <Field
                    label="Ciudad/zona (y geocercas)"
                    error={formState.errors.s1?.ciudadZona?.message}
                  >
                    <Input {...register('s1.ciudadZona')} />
                  </Field>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 2: operación y flujo */}
              <AccordionItem value="s2">
                <AccordionTrigger>2. Usuario y flujo de operación</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="Tipos de usuarios (lista separada por comas)"
                    error={formState.errors.s2?.tiposUsuarios?.message}
                  >
                    <Input {...register('s2.tiposUsuarios')} />
                  </Field>
                  <Field
                    label="Top 3 acciones del usuario principal"
                    error={
                      formState.errors.s2?.top3UsuarioPrincipal?.message
                    }
                  >
                    <Input {...register('s2.top3UsuarioPrincipal')} />
                  </Field>
                  <Field
                    label="Top 3 acciones del segundo usuario"
                    error={
                      formState.errors.s2?.top3SegundoUsuario?.message
                    }
                  >
                    <Input {...register('s2.top3SegundoUsuario')} />
                  </Field>
                  <Field
                    label="Aprobación manual de solicitudes"
                    error={
                      formState.errors.s2?.aprobacionManual?.message
                    }
                  >
                    <Select
                      value={watch('s2.aprobacionManual')}
                      onValueChange={(v: any) =>
                        setValue('s2.aprobacionManual', v)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Moderación" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SI">Sí</SelectItem>
                        <SelectItem value="NO">No</SelectItem>
                        <SelectItem value="N/A">N/A</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field
                    label="Describe el flujo de viaje (pedir → ... → calificar)"
                    error={formState.errors.s2?.flujoViaje?.message}
                  >
                    <Textarea {...register('s2.flujoViaje')} />
                  </Field>
                  <Field
                    label="¿Cómo se asigna el conductor?"
                    error={formState.errors.s2?.asignacionConductor?.message}
                  >
                    <Textarea {...register('s2.asignacionConductor')} />
                  </Field>
                  <Field
                    label="¿El pasajero elige conductor?"
                    error={
                      formState.errors.s2?.pasajeroEligeConductor?.message
                    }
                  >
                    <Select
                      value={watch('s2.pasajeroEligeConductor')}
                      onValueChange={(v: any) =>
                        setValue('s2.pasajeroEligeConductor', v)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Puede elegir" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SI">Sí</SelectItem>
                        <SelectItem value="NO">No</SelectItem>
                        <SelectItem value="N/A">N/A</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field
                    label="Política de cancelación / penalidad"
                    error={
                      formState.errors.s2?.cancelacionPenalidad?.message
                    }
                  >
                    <Textarea {...register('s2.cancelacionPenalidad')} />
                  </Field>
                  <Field
                    label="Tiempo para aceptar una solicitud"
                    error={
                      formState.errors.s2?.tiempoAceptarSolicitud?.message
                    }
                  >
                    <Input {...register('s2.tiempoAceptarSolicitud')} />
                  </Field>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 3: Historias de usuario */}
              <AccordionItem value="s3">
                <AccordionTrigger>
                  3. Historias de usuario (3 a 5)
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  {historiasFA.fields.map((f, idx) => (
                    <Field
                      key={f.id}
                      label={`Historia ${idx + 1}`}
                      error={
                        formState.errors.s3?.historias?.[idx]?.texto?.message
                      }
                    >
                      <Input
                        {...register(`s3.historias.${idx}.texto` as const)}
                        placeholder="Como [usuario] quiero [acción] para [beneficio]"
                      />
                    </Field>
                  ))}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={historiasFA.fields.length >= 5}
                      onClick={() => historiasFA.append({ texto: '' })}
                    >
                      Agregar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={historiasFA.fields.length <= 3}
                      onClick={() => historiasFA.remove(historiasFA.fields.length - 1)}
                    >
                      Quitar
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 4: proveedores y seguridad */}
              <AccordionItem value="s4">
                <AccordionTrigger>
                  4. Proveedores y seguridad
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="¿Quién presta el servicio?"
                    error={formState.errors.s4?.quienPrestaServicio?.message}
                  >
                    <Input {...register('s4.quienPrestaServicio')} />
                  </Field>
                  <Field
                    label="Proceso de registro de proveedores"
                    error={formState.errors.s4?.registroProveedores?.message}
                  >
                    <Textarea {...register('s4.registroProveedores')} />
                  </Field>
                  <Field
                    label="¿Quién atiende la solicitud paso a paso?"
                    error={
                      formState.errors.s4?.atiendeSolicitudPasoAPaso?.message
                    }
                  >
                    <Textarea {...register('s4.atiendeSolicitudPasoAPaso')} />
                  </Field>
                  <Field
                    label="¿Cómo se maneja la cancelación o el incumplimiento?"
                    error={formState.errors.s4?.cancelacionNoCumple?.message}
                  >
                    <Textarea {...register('s4.cancelacionNoCumple')} />
                  </Field>
                  <Field
                    label="Soporte al usuario (horario)"
                    error={
                      formState.errors.s4?.soporteUsuarioHorario?.message
                    }
                  >
                    <Input {...register('s4.soporteUsuarioHorario')} />
                  </Field>
                  <Field
                    label="Forma de cobro (tarjeta/yape/plin/efectivo)"
                    error={formState.errors.s4?.formaCobro?.message}
                  >
                    <Input {...register('s4.formaCobro')} />
                  </Field>
                  <Field
                    label="Comisión de la app"
                    error={formState.errors.s4?.comision?.message}
                  >
                    <Input {...register('s4.comision')} />
                  </Field>
                  <Field
                    label="Riesgos críticos"
                    error={formState.errors.s4?.riesgosCriticos?.message}
                  >
                    <Textarea {...register('s4.riesgosCriticos')} />
                  </Field>
                  <Field
                    label="Registro de conductor"
                    error={formState.errors.s4?.registroConductor?.message}
                  >
                    <Textarea {...register('s4.registroConductor')} />
                  </Field>
                  <Field
                    label="Documentos del conductor"
                    error={formState.errors.s4?.docsConductor?.message}
                  >
                    <Textarea {...register('s4.docsConductor')} />
                  </Field>
                  <Field
                    label="Validación del conductor"
                    error={formState.errors.s4?.validacionConductor?.message}
                  >
                    <Textarea {...register('s4.validacionConductor')} />
                  </Field>
                  <Field
                    label="Soporte a reclamos"
                    error={formState.errors.s4?.soporteReclamos?.message}
                  >
                    <Textarea {...register('s4.soporteReclamos')} />
                  </Field>
                  <Field
                    label="¿Quién responde? (horario)"
                    error={formState.errors.s4?.quienRespondeHorario?.message}
                  >
                    <Textarea {...register('s4.quienRespondeHorario')} />
                  </Field>
                  <Field
                    label="Seguridad mínima"
                    error={formState.errors.s4?.seguridadMinima?.message}
                  >
                    <Textarea {...register('s4.seguridadMinima')} />
                  </Field>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 5: Alcance Must/Should/Could */}
              <AccordionItem value="s5">
                <AccordionTrigger>
                  5. Alcance del MVP (Must / Should / Could)
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  {funcionesFA.fields.map((f, idx) => (
                    <div
                      key={f.id}
                      className="grid gap-3 md:grid-cols-12 items-end"
                    >
                      <div className="md:col-span-6">
                        <Field
                          label="Función / Idea"
                          error={
                            formState.errors.s5?.funciones?.[idx]?.idea?.message
                          }
                        >
                          <Input
                            {...register(
                              `s5.funciones.${idx}.idea` as const
                            )}
                          />
                        </Field>
                      </div>
                      <div className="md:col-span-3">
                        <Field
                          label="Prioridad"
                          error={
                            formState.errors.s5?.funciones?.[idx]?.prioridad
                              ?.message
                          }
                        >
                          <Select
                            value={watch(
                              `s5.funciones.${idx}.prioridad` as const
                            )}
                            onValueChange={(v: any) =>
                              setValue(
                                `s5.funciones.${idx}.prioridad` as const,
                                v
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Prioridad" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Must">Must</SelectItem>
                              <SelectItem value="Should">Should</SelectItem>
                              <SelectItem value="Could">Could</SelectItem>
                            </SelectContent>
                          </Select>
                        </Field>
                      </div>
                      <div className="md:col-span-3">
                        <Field label="Notas">
                          <Input
                            {...register(
                              `s5.funciones.${idx}.notas` as const
                            )}
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        funcionesFA.append({ idea: '', prioridad: 'Must', notas: '' })
                      }
                    >
                      Agregar fila
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={funcionesFA.fields.length <= 1}
                      onClick={() =>
                        funcionesFA.remove(funcionesFA.fields.length - 1)
                      }
                    >
                      Quitar última
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 6: UX/UI y branding */}
              <AccordionItem value="s6">
                <AccordionTrigger>6. UI/UX y branding</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="Nombre de la app (y breve descripción)"
                    error={formState.errors.s6?.nombreApp?.message}
                  >
                    <Input {...register('s6.nombreApp')} />
                  </Field>
                  <Field
                    label="Logo / Colores / Estilo"
                    error={formState.errors.s6?.logoColores?.message}
                  >
                    <Textarea {...register('s6.logoColores')} />
                  </Field>
                  {/* Referencias visuales */}
                  {['referencia1', 'referencia2', 'referencia3'].map((_, idx) => (
                    <Field
                      key={idx}
                      label={`Referencia ${idx + 1} (y qué te gusta de ella)`}
                      error={
                        formState.errors.s6?.referencias?.[idx]?.texto?.message
                      }
                    >
                      <Textarea
                        {...register(
                          `s6.referencias.${idx}.texto` as const
                        )}
                      />
                    </Field>
                  ))}
                  {/* Cosas que no te gustan */}
                  {['noGusta1', 'noGusta2', 'noGusta3'].map((_, idx) => (
                    <Field
                      key={idx}
                      label={`No me gusta ${idx + 1}`}
                      error={formState.errors.s6?.noGusta?.[idx]?.texto?.message}
                    >
                      <Textarea
                        {...register(`s6.noGusta.${idx}.texto` as const)}
                      />
                    </Field>
                  ))}
                  <Field
                    label="Idiomas"
                    error={formState.errors.s6?.idiomas?.message}
                  >
                    <div className="flex flex-wrap gap-4">
                      {['Español', 'Inglés', 'Otro'].map((idioma) => (
                        <label
                          key={idioma}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            value={idioma}
                            checked={watch('s6.idiomas').includes(idioma as any)}
                            onChange={(e) => {
                              const { checked, value } = e.target;
                              const current = watch('s6.idiomas');
                              if (checked && !current.includes(value as any)) {
                                setValue('s6.idiomas', [...current, value as any]);
                              } else if (!checked) {
                                setValue(
                                  's6.idiomas',
                                  current.filter((i) => i !== value)
                                );
                              }
                            }}
                          />
                          {idioma}
                        </label>
                      ))}
                    </div>
                  </Field>
                  {watch('s6.idiomas').includes('Otro') && (
                    <Field
                      label="Especifica el otro idioma"
                      error={formState.errors.s6?.otroIdioma?.message}
                    >
                      <Input {...register('s6.otroIdioma')} />
                    </Field>
                  )}
                </AccordionContent>
              </AccordionItem>
              {/* Sección 7: Legales e integraciones */}
              <AccordionItem value="s7">
                <AccordionTrigger>
                  7. Legales e integraciones
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="¿Cuál es la mayor restricción? (presupuesto, tiempo, etc.)"
                    error={
                      formState.errors.s7?.restriccionPrincipal?.message
                    }
                  >
                    <Textarea {...register('s7.restriccionPrincipal')} />
                  </Field>
                  <Field
                    label="Integraciones necesarias (pago, chat, mapas, etc.)"
                    error={formState.errors.s7?.integraciones?.message}
                  >
                    <Textarea {...register('s7.integraciones')} />
                  </Field>
                  <Field
                    label="¿Dónde publicarás?"
                    error={formState.errors.s7?.publicacion?.message}
                  >
                    <Select
                      value={watch('s7.publicacion')}
                      onValueChange={(v: any) => setValue('s7.publicacion', v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Plataforma" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Solo piloto interno">
                          Solo piloto interno
                        </SelectItem>
                        <SelectItem value="Play Store">Play Store</SelectItem>
                        <SelectItem value="App Store">App Store</SelectItem>
                        <SelectItem value="Ambas tiendas">
                          Ambas tiendas
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field
                    label="Políticas y términos (¿Quién los redacta?)"
                    error={
                      formState.errors.s7?.politicasTerminos?.message
                    }
                  >
                    <Textarea {...register('s7.politicasTerminos')} />
                  </Field>
                  <Field
                    label="Datos sensibles y privacidad"
                    error={
                      formState.errors.s7?.datosSensiblesPrivacidad?.message
                    }
                  >
                    <Textarea {...register('s7.datosSensiblesPrivacidad')} />
                  </Field>
                </AccordionContent>
              </AccordionItem>
              {/* Sección 8: Aprobación */}
              <AccordionItem value="s8">
                <AccordionTrigger>8. Aprobación</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Field
                    label="Nombre y cargo de quien aprueba"
                    error={
                      formState.errors.s8?.aprobacionNombreCargo?.message
                    }
                  >
                    <Input {...register('s8.aprobacionNombreCargo')} />
                  </Field>
                  <Field
                    label="Fecha de aprobación"
                    error={
                      formState.errors.s8?.aprobacionFecha?.message
                    }
                  >
                    <Input
                      {...register('s8.aprobacionFecha')}
                      type="date"
                    />
                  </Field>
                  <Field label="Firma">
                    <Input {...register('s8.firma')} placeholder="(opcional)" />
                  </Field>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {/* Actions */}
            <div className="flex flex-col md:flex-row gap-2 md:justify-between">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    toast({
                      title: 'Borrador',
                      description:
                        'Se guarda automáticamente mientras escribes.',
                    })
                  }
                >
                  Guardar borrador
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    localStorage.removeItem(DRAFT_KEY);
                    reset(defaultValues);
                  }}
                >
                  Limpiar
                </Button>
              </div>
              <Button
                type="submit"
                disabled={!formState.isValid || formState.isSubmitting}
              >
                {formState.isSubmitting ? 'Enviando...' : 'Enviar respuestas'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/**
 * Simple wrapper around form fields that displays a label and error message.
 *
 * Extracted as a helper to avoid repeating markup throughout the form. You can
 * customise it (e.g. adding icons, tooltips or help text) as needed.
 */
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}