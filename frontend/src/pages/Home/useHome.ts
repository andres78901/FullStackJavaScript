import { useState, useEffect, useCallback, useMemo } from 'react'
import apiClient from '../../config/axios'
import Swal from 'sweetalert2'

export interface Example {
  _id: string
  name: string
  description?: string
  active: boolean
  createdAt: string
  updatedAt: string
}

interface ApiResponse {
  data: Example[]
  count: number
  message: string
  code: number
}

export function useHome() {
  const [menuOpen, setMenuOpen] = useState<boolean>(true)
  const [resources, setResources] = useState<Example[]>([])
  const [count, setCount] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', description: '', active: true })
  const [viewModalOpen, setViewModalOpen] = useState<boolean>(false)
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false)
  const [selectedResource, setSelectedResource] = useState<Example | null>(null)
  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({})
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(12)
  const [searchFilter, setSearchFilter] = useState<string>('')

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true)
      const response = await apiClient.get<ApiResponse>('/')
      setResources(response.data.data || [])
      setCount(response.data.count || 0)
      setError(null)
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al cargar recursos'
      setError(errorMessage)
      
      if (err.response?.status === 401 || err.response?.status === 403) {
        console.error('Error de autenticación o permisos:', errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchResources()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (count > 0 && pageSize > 0) {
      const totalPages = Math.ceil(count / pageSize)
      if (page > totalPages && totalPages > 0) {
        setPage(1)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, pageSize])

  const filteredResources = useMemo(() => {
    if (!searchFilter.trim()) {
      return resources
    }

    const searchTerm = searchFilter.toLowerCase().trim()
    return resources.filter((resource) => {
      if (resource.name?.toLowerCase().includes(searchTerm)) return true
      if (resource.description?.toLowerCase().includes(searchTerm)) return true
      if (resource._id?.toLowerCase().includes(searchTerm)) return true
      if ((resource.active ? 'activo' : 'inactivo').includes(searchTerm)) return true
      if (new Date(resource.createdAt).toLocaleString().toLowerCase().includes(searchTerm)) return true
      if (new Date(resource.updatedAt).toLocaleString().toLowerCase().includes(searchTerm)) return true
      return false
    })
  }, [resources, searchFilter])

  const filteredCount = filteredResources.length

  const paginatedResources = useMemo(() => {
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredResources.slice(startIndex, endIndex)
  }, [filteredResources, page, pageSize])

  const totalPages = Math.ceil(filteredCount / pageSize)

  useEffect(() => {
    setPage(1)
  }, [searchFilter])

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePageSizeChange = (event: any) => {
    setPageSize(event.target.value)
    setPage(1)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await apiClient.post('/', formData)
      const message = response.data?.message || 'El recurso ha sido creado exitosamente'
      await Swal.fire({
        icon: 'success',
        title: '¡Creado!',
        text: message,
        confirmButtonColor: '#3B82F6',
        timer: 2000,
        showConfirmButton: true,
      })
      setFormData({ name: '', description: '', active: true })
      fetchResources()
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al crear recurso'
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      })
    }
  }

  const handleUpdate = async (id: string, updateData: { name: string; description: string; active: boolean }): Promise<boolean> => {
    try {
      const response = await apiClient.put(`/${id}`, updateData)
      const message = response.data?.message || 'El recurso ha sido actualizado exitosamente'
      closeAllModals()
      await Swal.fire({
        icon: 'success',
        title: '¡Actualizado!',
        text: message,
        confirmButtonColor: '#3B82F6',
        timer: 2000,
        showConfirmButton: true,
      })
      fetchResources()
      return true
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al actualizar recurso'
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      })
      return false
    }
  }

  const handleDelete = async () => {
    if (!selectedResource) return

    try {
      const response = await apiClient.delete(`/${selectedResource._id}`)
      const message = response.data?.message || 'El recurso ha sido eliminado exitosamente'
      closeAllModals()
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado!',
        text: message,
        confirmButtonColor: '#3B82F6',
        timer: 2000,
        showConfirmButton: true,
      })
      fetchResources()
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al eliminar recurso'
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      })
    }
  }

  const closeAllModals = () => {
    setViewModalOpen(false)
    setEditModalOpen(false)
    setDeleteModalOpen(false)
    setSelectedResource(null)
  }

  const openDeleteModal = (resource: Example) => {
    closeAllModals()
    setSelectedResource(resource)
    setDeleteModalOpen(true)
  }

  const openViewModal = (resource: Example) => {
    closeAllModals()
    setSelectedResource(resource)
    setViewModalOpen(true)
  }

  const openEditModal = (resource: Example) => {
    closeAllModals()
    setSelectedResource(resource)
    setFormData({
      name: resource.name,
      description: resource.description || '',
      active: resource.active,
    })
    setEditModalOpen(true)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResource) return

    const success = await handleUpdate(selectedResource._id, formData)
    if (success) {
      setFormData({ name: '', description: '', active: true })
    }
  }

  const toggleCardExpand = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return {
    // Estado
    menuOpen,
    setMenuOpen,
    resources,
    count,
    loading,
    error,
    formData,
    setFormData,
    viewModalOpen,
    editModalOpen,
    deleteModalOpen,
    selectedResource,
    expandedCards,
    page,
    pageSize,
    searchFilter,
    setSearchFilter,
    filteredResources,
    filteredCount,
    paginatedResources,
    totalPages,
    // Funciones
    fetchResources,
    handlePageChange,
    handlePageSizeChange,
    handleCreate,
    handleUpdate,
    handleDelete,
    closeAllModals,
    openDeleteModal,
    openViewModal,
    openEditModal,
    handleEditSubmit,
    toggleCardExpand,
    truncateText,
    setError,
  }
}
