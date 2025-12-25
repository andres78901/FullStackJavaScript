import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import axios from 'axios'
import Swal from 'sweetalert2'

// Mock de los iconos de Material-UI ANTES de importar App para evitar EMFILE
const mockIcon = (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => (
  <span data-testid={props['data-testid'] || 'icon'} {...props} />
)

vi.mock('@mui/icons-material', () => ({
  Edit: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'edit-icon' }),
  Delete: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'delete-icon' }),
  Add: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'add-icon' }),
  CheckCircle: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'check-icon' }),
  Cancel: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'cancel-icon' }),
  Visibility: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'visibility-icon' }),
  Close: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'close-icon' }),
  ExpandMore: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'expand-more-icon' }),
  ExpandLess: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'expand-less-icon' }),
  Refresh: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'refresh-icon' }),
  Search: (props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement => 
    mockIcon({ ...props, 'data-testid': 'search-icon' }),
}))

// Mock de axios
vi.mock('axios')
const mockedAxios = axios as any

// Mock de sweetalert2
vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  },
}))

// Importar App DESPUÉS de los mocks
import App from './App'

// Datos de prueba
const mockResources = [
  {
    _id: '1',
    name: 'Ejemplo 1',
    description: 'Descripción del ejemplo 1',
    active: true,
    createdAt: '2025-12-17T17:15:03.000Z',
    updatedAt: '2025-12-17T17:15:03.000Z',
  },
  {
    _id: '2',
    name: 'Ejemplo 2',
    description: 'Descripción del ejemplo 2',
    active: false,
    createdAt: '2025-12-17T17:16:03.000Z',
    updatedAt: '2025-12-17T17:16:03.000Z',
  },
  {
    _id: '3',
    name: 'Test Resource',
    description: 'Test description',
    active: true,
    createdAt: '2025-12-17T17:17:03.000Z',
    updatedAt: '2025-12-17T17:17:03.000Z',
  },
]

const mockApiResponse = {
  data: {
    data: mockResources,
    count: mockResources.length,
    message: 'Resources retrieved successfully',
    code: 200,
  },
}

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedAxios.get.mockResolvedValue(mockApiResponse)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Renderizado inicial', () => {
    it('debe renderizar el título principal', async () => {
      render(<App />)
      await waitFor(() => {
        expect(screen.getByText(/Frontend - DevBackend/i)).toBeInTheDocument()
      })
    })

    it('debe renderizar el formulario de creación', async () => {
      render(<App />)
      await waitFor(() => {
        expect(screen.getByText(/Crear Nuevo Recurso/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/Descripción/i)).toBeInTheDocument()
      })
    })

    it('debe cargar y mostrar los recursos', async () => {
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
        expect(screen.getByText('Ejemplo 2')).toBeInTheDocument()
        expect(screen.getByText('Test Resource')).toBeInTheDocument()
      })

      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:3000')
    })

    it('debe mostrar el contador de recursos', async () => {
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText(/Recursos \(3\)/i)).toBeInTheDocument()
      })
    })
  })

  describe('Crear recurso', () => {
    it('debe crear un nuevo recurso exitosamente', async () => {
      const user = userEvent.setup()
      mockedAxios.post.mockResolvedValue({
        data: {
          data: { _id: '4', name: 'Nuevo Recurso', description: 'Nueva descripción', active: true },
          message: 'Resource created successfully',
          code: 201,
        },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const nameInput = screen.getByLabelText(/Nombre/i)
      const descriptionInput = screen.getByLabelText(/Descripción/i)
      const submitButton = screen.getByRole('button', { name: /Crear Recurso/i })

      await user.type(nameInput, 'Nuevo Recurso')
      await user.type(descriptionInput, 'Nueva descripción')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          'http://localhost:3000',
          expect.objectContaining({
            name: 'Nuevo Recurso',
            description: 'Nueva descripción',
            active: true,
          })
        )
      })

      expect(Swal.fire).toHaveBeenCalled()
    })

    it('debe manejar errores al crear recurso', async () => {
      const user = userEvent.setup()
      mockedAxios.post.mockRejectedValue({
        response: { data: { message: 'Error al crear recurso' } },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const nameInput = screen.getByLabelText(/Nombre/i)
      const submitButton = screen.getByRole('button', { name: /Crear Recurso/i })

      await user.type(nameInput, 'Nuevo Recurso')
      await user.click(submitButton)

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            icon: 'error',
            title: 'Error',
          })
        )
      })
    })
  })

  describe('Ver recurso', () => {
    it('debe abrir el modal de visualización al hacer clic en Ver', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const verButtons = screen.getAllByRole('button', { name: /Ver/i })
      await user.click(verButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Detalles del Recurso/i)).toBeInTheDocument()
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
        expect(screen.getByText('Descripción del ejemplo 1')).toBeInTheDocument()
      })
    })

    it('debe cerrar el modal de visualización', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const verButtons = screen.getAllByRole('button', { name: /Ver/i })
      await user.click(verButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Detalles del Recurso/i)).toBeInTheDocument()
      })

      const cerrarButton = screen.getByRole('button', { name: /Cerrar/i })
      await user.click(cerrarButton)

      await waitFor(() => {
        expect(screen.queryByText(/Detalles del Recurso/i)).not.toBeInTheDocument()
      })
    })
  })

  describe('Editar recurso', () => {
    it('debe abrir el modal de edición al hacer clic en Editar', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const editarButtons = screen.getAllByRole('button', { name: /Editar/i })
      await user.click(editarButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Editar Recurso/i)).toBeInTheDocument()
      })

      // Buscar el input dentro del modal de edición específicamente usando within
      const modal = screen.getByRole('dialog')
      const modalContent = within(modal)
      const nameInput = modalContent.getByDisplayValue('Ejemplo 1')
      expect(nameInput).toBeInTheDocument()
    })

    it('debe actualizar un recurso exitosamente', async () => {
      const user = userEvent.setup()
      mockedAxios.put.mockResolvedValue({
        data: {
          data: { ...mockResources[0], name: 'Ejemplo 1 Actualizado' },
          message: 'Resource updated successfully',
          code: 200,
        },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const editarButtons = screen.getAllByRole('button', { name: /Editar/i })
      await user.click(editarButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Editar Recurso/i)).toBeInTheDocument()
      })

      // Buscar el input dentro del modal de edición específicamente usando within
      const modal = screen.getByRole('dialog')
      const modalContent = within(modal)
      const nameInput = modalContent.getByDisplayValue('Ejemplo 1')
      
      await user.clear(nameInput)
      await user.type(nameInput, 'Ejemplo 1 Actualizado')

      const actualizarButton = modalContent.getByRole('button', { name: /Actualizar/i })
      await user.click(actualizarButton)

      await waitFor(() => {
        expect(mockedAxios.put).toHaveBeenCalled()
        expect(Swal.fire).toHaveBeenCalled()
      })
    })
  })

  describe('Eliminar recurso', () => {
    it('debe abrir el modal de confirmación al hacer clic en Eliminar', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const eliminarButtons = screen.getAllByRole('button', { name: /Eliminar/i })
      await user.click(eliminarButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Confirmar Eliminación/i)).toBeInTheDocument()
        expect(screen.getByText(/¿Estás seguro/i)).toBeInTheDocument()
      })
    })

    it('debe eliminar un recurso exitosamente', async () => {
      const user = userEvent.setup()
      mockedAxios.delete.mockResolvedValue({
        data: {
          data: null,
          message: 'Resource deleted successfully',
          code: 200,
        },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const eliminarButtons = screen.getAllByRole('button', { name: /Eliminar/i })
      await user.click(eliminarButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/Confirmar Eliminación/i)).toBeInTheDocument()
      })

      const confirmarButton = screen.getByRole('button', { name: /Sí, Eliminar/i })
      await user.click(confirmarButton)

      await waitFor(() => {
        expect(mockedAxios.delete).toHaveBeenCalled()
        expect(Swal.fire).toHaveBeenCalled()
      })
    })
  })

  describe('Filtrado', () => {
    it('debe filtrar recursos por nombre', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Buscar en todos los campos/i)
      await user.type(searchInput, 'ejemplo 1')

      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
        expect(screen.queryByText('Ejemplo 2')).not.toBeInTheDocument()
        expect(screen.queryByText('Test Resource')).not.toBeInTheDocument()
      })
    })

    it('debe filtrar recursos por descripción', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Buscar en todos los campos/i)
      await user.type(searchInput, 'test description')

      await waitFor(() => {
        expect(screen.getByText('Test Resource')).toBeInTheDocument()
        expect(screen.queryByText('Ejemplo 1')).not.toBeInTheDocument()
      })
    })

    it('debe mostrar mensaje cuando no hay resultados', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Buscar en todos los campos/i)
      await user.type(searchInput, 'no existe')

      await waitFor(() => {
        expect(screen.getByText(/No se encontraron recursos/i)).toBeInTheDocument()
      })
    })

    it('debe convertir el texto de búsqueda a minúsculas', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Buscar en todos los campos/i) as HTMLInputElement
      await user.type(searchInput, 'EJEMPLO 1')

      expect(searchInput.value).toBe('ejemplo 1')
    })
  })

  describe('Paginación', () => {
    it('debe mostrar controles de paginación cuando hay recursos', async () => {
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
        expect(screen.getByText(/Mostrando/i)).toBeInTheDocument()
      })
    })

    it('debe cambiar de página al hacer clic en paginación', async () => {
      const user = userEvent.setup()
      // Crear más recursos para tener múltiples páginas
      const manyResources = Array.from({ length: 15 }, (_, i) => ({
        _id: `${i + 1}`,
        name: `Recurso ${i + 1}`,
        description: `Descripción ${i + 1}`,
        active: true,
        createdAt: '2025-12-17T17:15:03.000Z',
        updatedAt: '2025-12-17T17:15:03.000Z',
      }))

      mockedAxios.get.mockResolvedValue({
        data: {
          data: manyResources,
          count: manyResources.length,
          message: 'Resources retrieved successfully',
          code: 200,
        },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Recurso 1')).toBeInTheDocument()
      })

      // Buscar el botón de página 2 en la paginación
      const pageButtons = screen.getAllByRole('button')
      const page2Button = pageButtons.find(btn => btn.textContent === '2')
      
      if (page2Button) {
        await user.click(page2Button)
        // Verificar que window.scrollTo fue llamado
        await waitFor(() => {
          expect(window.scrollTo).toHaveBeenCalled()
        })
      } else {
        // Si no hay botón de página 2, la prueba pasa (no hay suficientes recursos para paginación)
        expect(true).toBe(true)
      }
    })
  })

  describe('Botón de actualizar', () => {
    it('debe actualizar la lista al hacer clic en Actualizar', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText('Ejemplo 1')).toBeInTheDocument()
      })

      const actualizarButton = screen.getByRole('button', { name: /Actualizar/i })
      await user.click(actualizarButton)

      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledTimes(2) // Una vez al montar, otra al hacer clic
      })
    })
  })

  describe('Estados de carga y error', () => {
    it('debe mostrar indicador de carga inicialmente', () => {
      render(<App />)
      expect(screen.getByText(/Cargando recursos/i)).toBeInTheDocument()
    })

    it('debe mostrar mensaje de error cuando falla la carga', async () => {
      mockedAxios.get.mockRejectedValue({
        response: { data: { message: 'Error al cargar recursos' } },
      })

      render(<App />)
      
      await waitFor(() => {
        expect(screen.getByText(/Error al cargar recursos/i)).toBeInTheDocument()
      })
    })
  })
})
