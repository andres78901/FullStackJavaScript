# 🔧 Solución: Errores de HTML

## 📋 Posibles Errores de HTML Comunes

Si estás viendo errores de HTML en la consola del navegador o en las herramientas de validación, aquí están las soluciones más comunes:

---

## ✅ 1. Verificar Errores de Validación HTML

### Opción A: Usar el Validador W3C
1. Abre tu aplicación en el navegador
2. Abre DevTools (F12)
3. Ve a la pestaña "Console"
4. Busca errores marcados como "HTML validation" o "Warning"

### Opción B: Validar con W3C Validator Online
1. Ve a: https://validator.w3.org/
2. Ingresa la URL de tu aplicación o sube el HTML generado
3. Revisa los errores reportados

---

## 🔍 Problemas Comunes y Soluciones

### 1. Atributos `aria-label` faltantes o incorrectos

**Problema**: Botones y elementos interactivos sin etiquetas de accesibilidad.

**Solución**: Asegúrate de que todos los botones tengan `aria-label` descriptivos:

```tsx
// ✅ Correcto
<IconButton
  aria-label="Abrir menú de navegación"
  onClick={handleMenuClick}
>

// ❌ Incorrecto
<IconButton onClick={handleMenuClick}>
```

### 2. Elementos `<img>` sin atributo `alt`

**Problema**: Si hay imágenes, deben tener atributo `alt`.

**Solución**:
```tsx
<img src="..." alt="Descripción de la imagen" />
```

### 3. Formularios sin labels asociados

**Problema**: Inputs sin labels asociados correctamente.

**Solución**: Usar `TextField` de Material-UI que ya incluye labels, o asociar labels manualmente:

```tsx
// ✅ Material-UI TextField ya tiene label integrado
<TextField
  label="Email"
  id="email-input"
  name="email"
/>

// O con label manual
<label htmlFor="email-input">Email</label>
<input id="email-input" name="email" />
```

### 4. Elementos `<div>` usados como botones

**Problema**: Usar `<div onClick={...}>` en lugar de `<button>`.

**Solución**: Usar elementos semánticos correctos:

```tsx
// ✅ Correcto
<Button onClick={handleClick}>Click me</Button>

// ❌ Incorrecto
<div onClick={handleClick}>Click me</div>
```

### 5. Múltiples elementos con el mismo `id`

**Problema**: IDs duplicados en el DOM.

**Solución**: Asegúrate de que cada `id` sea único, especialmente en listas:

```tsx
// ✅ Correcto
{items.map((item, index) => (
  <div key={item.id} id={`item-${item.id}`}>
    {item.name}
  </div>
))}

// ❌ Incorrecto (si items tienen IDs repetidos)
{items.map((item) => (
  <div id={item.id}>{item.name}</div>
))}
```

### 6. Estructura HTML incorrecta (elementos anidados inválidos)

**Problema**: Elementos HTML anidados de forma incorrecta (ej: `<p>` dentro de `<p>`).

**Solución**: Revisar la estructura del DOM generado:

```tsx
// ✅ Correcto
<Box>
  <Typography>Texto</Typography>
</Box>

// ❌ Incorrecto (párrafo dentro de párrafo)
<p>
  <p>Texto</p>
</p>
```

---

## 🔧 Correcciones Aplicadas

Si encuentras errores específicos, aquí hay algunas correcciones comunes que puedes aplicar:

### Mejorar accesibilidad en AppBar

```tsx
<IconButton
  color="inherit"
  aria-label="Abrir menú de navegación"
  aria-expanded={menuOpen}
  edge="start"
  onClick={onMenuClick}
>
  <MenuIcon />
</IconButton>
```

### Asegurar que los formularios tengan nombres únicos

Todos los TextFields ya tienen `id` y `name` únicos en los componentes actuales.

---

## 🛠️ Herramientas para Detectar Errores HTML

### 1. Chrome DevTools
- Abre DevTools (F12)
- Ve a la pestaña "Elements"
- Busca iconos de advertencia amarillos o rojos
- Revisa la pestaña "Console" para errores de validación

### 2. React DevTools
- Instala la extensión React DevTools
- Verifica que los componentes se rendericen correctamente

### 3. Lighthouse (Chrome DevTools)
- Abre DevTools (F12)
- Ve a la pestaña "Lighthouse"
- Ejecuta un análisis de accesibilidad
- Revisa los problemas reportados

### 4. axe DevTools (Extensión)
- Instala la extensión axe DevTools
- Ejecuta un análisis de accesibilidad
- Revisa los problemas reportados

---

## 📝 Verificación Rápida

Ejecuta esta verificación en tu consola del navegador:

```javascript
// Verificar elementos sin aria-label
document.querySelectorAll('button, [role="button"]').forEach(el => {
  if (!el.getAttribute('aria-label') && !el.textContent.trim()) {
    console.warn('Botón sin aria-label:', el);
  }
});

// Verificar imágenes sin alt
document.querySelectorAll('img').forEach(img => {
  if (!img.getAttribute('alt')) {
    console.warn('Imagen sin alt:', img);
  }
});

// Verificar IDs duplicados
const ids = {};
document.querySelectorAll('[id]').forEach(el => {
  const id = el.id;
  if (ids[id]) {
    console.error('ID duplicado:', id);
  }
  ids[id] = true;
});
```

---

## 🎯 Si Persisten los Errores

Si después de revisar todo lo anterior aún ves errores de HTML:

1. **Copia el mensaje de error exacto** de la consola
2. **Verifica qué componente lo está causando** usando React DevTools
3. **Revisa el HTML generado** en la pestaña Elements de DevTools
4. **Compara con las mejores prácticas** de HTML5 semántico

---

## ✅ Checklist de Validación HTML

- [ ] Todos los botones tienen `aria-label` o texto descriptivo
- [ ] Todas las imágenes tienen atributo `alt`
- [ ] Todos los inputs tienen labels asociados
- [ ] No hay IDs duplicados en el DOM
- [ ] La estructura HTML es semánticamente correcta
- [ ] Los formularios tienen `action` y `method` si es necesario (o manejan submit con JS)
- [ ] No hay elementos anidados inválidos (`<p>` dentro de `<p>`, etc.)
- [ ] Los elementos interactivos tienen roles ARIA apropiados
- [ ] El HTML es válido según el validador W3C

---

## 📚 Recursos Adicionales

- [W3C HTML Validator](https://validator.w3.org/)
- [MDN HTML Elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element)
- [WebAIM: Introduction to ARIA](https://webaim.org/articles/aria/)
- [React Accessibility](https://react.dev/learn/accessibility)
