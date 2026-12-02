// La forma de ErrorRespuesta de la API: { estado, mensaje, errores }
export interface ErrorApi {
  estado: number;
  mensaje: string;
  errores: Record<string, string>; // campo → mensaje (solo en los 400 de validación)
}