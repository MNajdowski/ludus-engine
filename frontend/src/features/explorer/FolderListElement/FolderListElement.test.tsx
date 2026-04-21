import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import FolderListElement from './FolderListElement'
import useProjectStore from '../../../store/useProject'
import { useCreateFile, useCreateFolder } from '../../../api/hooks/domain'

// Mock dependencies
vi.mock('../../../store/useProject')
vi.mock('../../../api/hooks/domain')

describe('FolderListElement', () => {
  const mockFolder = { id: 'f1', name: 'Root Folder', parent_id: null }
  
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Default store mock
    ;(useProjectStore as any).mockReturnValue({
      folders: [mockFolder],
      files: [],
      addFolder: vi.fn(),
      addFile: vi.fn(),
    })

    // Default mutation mocks
    ;(useCreateFile as any).mockReturnValue({ post: vi.fn() })
    ;(useCreateFolder as any).mockReturnValue({ post: vi.fn() })
  })

  it('renders folder name', () => {
    render(<FolderListElement folder={mockFolder} />)
    expect(screen.getByText('Root Folder')).toBeInTheDocument()
  })

  it('toggles children when clicked', async () => {
    const subFolder = { id: 'f2', name: 'Sub Folder', parent_id: 'f1' }
    ;(useProjectStore as any).mockReturnValue({
      folders: [mockFolder, subFolder],
      files: [],
      addFolder: vi.fn(),
      addFile: vi.fn(),
    })

    render(<FolderListElement folder={mockFolder} />)
    
    // Initially subfolder should not be visible because it's closed
    expect(screen.queryByText('Sub Folder')).not.toBeInTheDocument()

    // Click to open
    fireEvent.click(screen.getByText('Root Folder'))
    
    expect(screen.getByText('Sub Folder')).toBeInTheDocument()
  })

  it('shows context menu on right click', () => {
    render(<FolderListElement folder={mockFolder} />)
    
    fireEvent.contextMenu(screen.getByText('Root Folder'))
    
    expect(screen.getByText('New Note')).toBeInTheDocument()
    expect(screen.getByText('New Dashboard')).toBeInTheDocument()
    expect(screen.getByText('New Folder')).toBeInTheDocument()
  })
})
