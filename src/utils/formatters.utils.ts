/**
 * Iniciales de un nombre completo, para avatares sin foto.
 * Ej.: "Darlene Robertson" → "DR"
 */
export function getInitials(fullName: string, maxInitials = 2): string {
    return fullName
        .trim()
        .split(/\s+/)
        .slice(0, maxInitials)
        .map((namePart) => namePart.charAt(0).toUpperCase())
        .join("");
}

/**
 * Pasa el texto a minúsculas y le quita las tildes, así "Café" queda como
 * "cafe". Sirve para que las búsquedas encuentren lo mismo sin importar cómo
 * lo escriba la persona.
 */
export function normalizeText(value: string): string {
    return value
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");
}