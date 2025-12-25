import React from 'react'

// Mock de todos los iconos de Material-UI
export const mockIcon = (props: any) => <span data-testid={props['data-testid'] || 'icon'} {...props} />

// Mock de los iconos específicos usados en la aplicación
vi.mock('@mui/icons-material', () => ({
  Edit: (props: any) => mockIcon({ ...props, 'data-testid': 'edit-icon' }),
  Delete: (props: any) => mockIcon({ ...props, 'data-testid': 'delete-icon' }),
  Add: (props: any) => mockIcon({ ...props, 'data-testid': 'add-icon' }),
  CheckCircle: (props: any) => mockIcon({ ...props, 'data-testid': 'check-icon' }),
  Cancel: (props: any) => mockIcon({ ...props, 'data-testid': 'cancel-icon' }),
  Visibility: (props: any) => mockIcon({ ...props, 'data-testid': 'visibility-icon' }),
  Close: (props: any) => mockIcon({ ...props, 'data-testid': 'close-icon' }),
  ExpandMore: (props: any) => mockIcon({ ...props, 'data-testid': 'expand-more-icon' }),
  ExpandLess: (props: any) => mockIcon({ ...props, 'data-testid': 'expand-less-icon' }),
  Refresh: (props: any) => mockIcon({ ...props, 'data-testid': 'refresh-icon' }),
  Search: (props: any) => mockIcon({ ...props, 'data-testid': 'search-icon' }),
}))
