import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useChecklistStore = create(
  persist(
    (set, get) => ({
      documents: [],
      globalProgress: 0,

      // Acciones que modifican directamente el estado persistente
      addDocument: (name) => {
        set((state) => {
          const newDocument = {
            id: Date.now().toString(),
            name,
            checklistItems: [
              {
                id: `item-${Date.now()}-1`,
                text: 'Primera tarea',
                completed: false,
              },
            ],
            completedPercentage: 0,
          };
          
          const newDocuments = [...state.documents, newDocument];
          const globalProgress = calculateGlobalProgressFromDocuments(newDocuments);
          
          return {
            documents: newDocuments,
            globalProgress,
          };
        });
      },

      removeDocument: (id) => {
        set((state) => {
          const newDocuments = state.documents.filter(doc => doc.id !== id);
          const globalProgress = calculateGlobalProgressFromDocuments(newDocuments);
          
          return {
            documents: newDocuments,
            globalProgress,
          };
        });
      },

      // Solo se llaman después de confirmar cambios
      updateDocument: (updatedDocument) => {
        set((state) => {
          const newDocuments = state.documents.map(doc => 
            doc.id === updatedDocument.id ? updatedDocument : doc
          );
          const globalProgress = calculateGlobalProgressFromDocuments(newDocuments);
          
          return {
            documents: newDocuments,
            globalProgress,
          };
        });
      },

      updateAllDocuments: (newDocuments) => {
        set((state) => {
          const globalProgress = calculateGlobalProgressFromDocuments(newDocuments);
          
          return {
            documents: newDocuments,
            globalProgress,
          };
        });
      },
    }),
    {
      name: 'checklist-storage',
      getStorage: () => localStorage,
    }
  )
);

const calculateGlobalProgressFromDocuments = (documents) => {
  if (documents.length === 0) return 0;
  
  const totalItems = documents.reduce((acc, doc) => acc + doc.checklistItems.length, 0);
  const totalCompleted = documents.reduce((acc, doc) => {
    const completed = doc.checklistItems.filter(item => item.completed).length;
    return acc + completed;
  }, 0);
  
  return totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;
};