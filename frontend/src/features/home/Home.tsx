import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Home.module.css';
import { useProjects, useCreateProject, useUploadFile, useDeleteProject } from '../../api/hooks/domain';
import { BASE_URL } from '../../api/client';
import { Container, Grid, Stack } from '../ui/Layout/Layout';
import { Heading, Text } from '../ui/Typography/Typography';
import Card from '../ui/Card/Card';
import Button from '../ui/Button/Button';
import Input from '../ui/Input/Input';
import FileInput from '../ui/FileInput/FileInput';
import Fab from '../ui/Fab/Fab';
import Dialog from '../ui/Dialog/Dialog';
import IconButton from '../ui/IconButton/IconButton';
import { LoadingState, ErrorState } from '../ui/Feedback/Feedback';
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

    const [projectToDelete, setProjectToDelete] = useState<{id: string, name: string} | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleCreateProject = async () => {
        if (!newProjectName.trim() || isCreating) return;
        
        setIsCreating(true);
        let thumbnail_url = null;

        if (selectedFile) {
            const uploadResult = await upload(selectedFile);
            if (uploadResult) thumbnail_url = uploadResult.url;
        }

        const project = await createProject({ 
            name: newProjectName,
            thumbnail_url: thumbnail_url
        });

        setIsCreating(false);
        if (project) navigate(`/projects/${project.id}`);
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
            <Container size="full">
                <Stack gap={12} className={styles.header}>
                    <Stack align="center" gap={2}>
                        <Heading level={1}>Ludus Engine</Heading>
                        <Text variant="muted">Select a project to continue your board game design journey.</Text>
                    </Stack>

                    {loading ? (
                        <LoadingState title="Fetching Projects" />
                    ) : error ? (
                        <ErrorState message={error} />
                    ) : projects?.length === 0 ? (
                        <Text variant="muted" center>No projects found. Create your first one!</Text>
                    ) : (
                        <Grid minWidth={280} gap={32}>
                            {projects?.map(project => (
                                <Card 
                                    key={project.id}
                                    height={240}
                                    overlaid
                                    onClick={() => navigate(`/projects/${project.id}`)}
                                    media={project.thumbnail_url ? (
                                        <img 
                                            src={`${BASE_URL}${project.thumbnail_url}`} 
                                            className={styles.thumbnail} 
                                            alt={project.name} 
                                        />
                                    ) : (
                                        <Layout size={48} strokeWidth={1} />
                                    )}
                                    actions={
                                        <IconButton 
                                            icon={<Trash2 size={16} />} 
                                            variant="danger"
                                            onClick={() => setProjectToDelete({ id: project.id, name: project.name })}
                                            title="Delete Project"
                                        />
                                    }
                                >
                                    <span className={styles.projectName}>{project.name}</span>
                                    <div className={styles.projectMeta}>
                                        <span className={styles.projectId}>{project.id.substring(0, 4).toUpperCase()}</span>
                                        <span className={styles.statusTag}>Active</span>
                                    </div>
                                </Card>
                            ))}
                        </Grid>
                    )}
                </Stack>
            </Container>

            <Fab 
                icon={<Plus size={24} />} 
                position="topRight" 
                onClick={() => setIsModalOpen(true)}
                title="Create New Project"
            />

            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <Stack gap={6}>
                            <Stack gap={1}>
                                <Heading level={2}>New Project</Heading>
                                <Text size="sm" variant="muted">Create a workspace for your next game design.</Text>
                            </Stack>
                            
                            <Stack gap={4}>
                                <Input 
                                    label="Project Name"
                                    placeholder="e.g. Galactic Conquest"
                                    value={newProjectName}
                                    onChange={e => setNewProjectName(e.target.value)}
                                    onEnter={handleCreateProject}
                                    autoFocus
                                />

                                <Stack gap={2}>
                                    <label className={styles.inputLabel}>Thumbnail Image (Optional)</label>
                                    <FileInput onFileSelect={setSelectedFile} label="Select Thumbnail" />
                                </Stack>
                            </Stack>

                            <Stack direction="horizontal" justify="end" gap={3}>
                                <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button 
                                    onClick={handleCreateProject} 
                                    disabled={!newProjectName.trim() || isCreating}
                                >
                                    {isCreating ? "Creating..." : "Create Project"}
                                </Button>
                            </Stack>
                        </Stack>
                    </div>
                </div>
            )}

            <Dialog 
                isOpen={!!projectToDelete}
                onClose={() => setProjectToDelete(null)}
                onConfirm={handleDeleteProject}
                title="Delete Project"
                message={`Are you sure you want to delete "${projectToDelete?.name}"?`}
                type="danger"
                confirmLabel="Delete Project"
                loading={isDeleting}
            />
        </div>
    );
};

export default Home;
