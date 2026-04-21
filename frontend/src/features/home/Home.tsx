import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Home.module.css';
import { useProjects, useCreateProject, useUploadFile, useDeleteProject } from '../../api/hooks/domain';
import { BASE_URL } from '../../api/client';
import Button from '../ui/Button/Button';
import Input from '../ui/Input/Input';
import FileInput from '../ui/FileInput/FileInput';
import Fab from '../ui/Fab/Fab';
import Dialog from '../ui/Dialog/Dialog';
import IconButton from '../ui/IconButton/IconButton';
import { Plus, Layout, Trash2 } from 'lucide-react';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { data: projects, loading, error, refetch } = useProjects();
    const { post: createProject } = useCreateProject();
    const { remove: deleteProjectApi } = useDeleteProject();
    const { upload } = useUploadFile();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    // Delete handling state
    const [projectToDelete, setProjectToDelete] = useState<{id: string, name: string} | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleCreateProject = async () => {
        if (!newProjectName.trim() || isCreating) return;
        
        setIsCreating(true);
        let thumbnail_url = null;

        if (selectedFile) {
            const uploadResult = await upload(selectedFile);
            if (uploadResult) {
                thumbnail_url = uploadResult.url;
            }
        }

        const project = await createProject({ 
            name: newProjectName,
            thumbnail_url: thumbnail_url
        });

        setIsCreating(false);
        if (project) {
            navigate(`/projects/${project.id}`);
        }
    };

    const handleDeleteProject = async () => {
        if (!projectToDelete) return;
        setIsDeleting(true);
        const success = await deleteProjectApi(projectToDelete.id);
        setIsDeleting(false);
        if (success) {
            setProjectToDelete(null);
            refetch();
        }
    };

    return (
        <div className={styles.homeContainer}>
            <div className={styles.content}>
                <header className={styles.header}>
                    <h1 className={styles.title}>Ludus Engine</h1>
                    <p className={styles.subtitle}>Select a project to continue your board game design journey.</p>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--text-muted)' }}>
                        Loading projects...
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--danger)' }}>
                        Error: {error}
                    </div>
                ) : projects?.length === 0 ? (
                    <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--text-muted)' }}>
                        No projects found. Create your first one using the button in the corner!
                    </div>
                ) : (
                    <div className={styles.projectGrid}>
                        {projects?.map(project => (
                            <div 
                                key={project.id} 
                                className={styles.projectCard}
                                onClick={() => navigate(`/projects/${project.id}`)}
                            >
                                <div className={styles.imageArea}>
                                    {project.thumbnail_url ? (
                                        <img 
                                            src={`${BASE_URL}${project.thumbnail_url}`} 
                                            className={styles.thumbnail} 
                                            alt={project.name} 
                                        />
                                    ) : (
                                        <Layout size={48} strokeWidth={1} />
                                    )}
                                    <div className={styles.imageOverlay} />

                                    <div className={styles.deleteOverlay}>
                                        <IconButton 
                                            icon={<Trash2 size={16} />} 
                                            variant="danger"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setProjectToDelete({ id: project.id, name: project.name });
                                            }}
                                            title="Delete Project"
                                        />
                                    </div>
                                    
                                    <div className={styles.cardContent}>
                                        <span className={styles.projectName}>{project.name}</span>
                                        <div className={styles.projectMeta}>
                                            <span className={styles.projectId}>{project.id.substring(0, 4).toUpperCase()}</span>
                                            <span className={styles.statusTag}>Active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Fab 
                icon={<Plus size={24} />} 
                position="topRight" 
                onClick={() => setIsModalOpen(true)}
                title="Create New Project"
            />

            {/* Create Project Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div>
                            <h2 className={styles.modalTitle}>New Project</h2>
                            <p className={styles.subtitle}>Create a workspace for your next game design.</p>
                        </div>
                        
                        <div className={styles.modalForm}>
                            <Input 
                                label="Project Name"
                                placeholder="e.g. Galactic Conquest"
                                value={newProjectName}
                                onChange={e => setNewProjectName(e.target.value)}
                                onEnter={handleCreateProject}
                                autoFocus
                            />

                            <div>
                                <label className={styles.inputLabel}>Thumbnail Image (Optional)</label>
                                <FileInput onFileSelect={setSelectedFile} label="Select Thumbnail" />
                            </div>
                        </div>

                        <div className={styles.modalActions}>
                            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button 
                                onClick={handleCreateProject} 
                                disabled={!newProjectName.trim() || isCreating}
                            >
                                {isCreating ? "Creating..." : "Create Project"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <Dialog 
                isOpen={!!projectToDelete}
                onClose={() => setProjectToDelete(null)}
                onConfirm={handleDeleteProject}
                title="Delete Project"
                message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone and all associated files will be lost.`}
                type="danger"
                confirmLabel="Delete Project"
                loading={isDeleting}
            />
        </div>
    );
};

export default Home;
