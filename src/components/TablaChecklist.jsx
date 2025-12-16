import React, { useState, useEffect } from 'react';
import { useChecklistStore } from '../store/checklistStore';

// Iconos SVG inline
const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
  </svg>
);

const SaveIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const AlertIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.196 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

const TablaChecklist = () => {
  // Store persistente
  const { 
    documents: persistedDocuments, 
    globalProgress: persistedGlobalProgress,
    addDocument,
    removeDocument,
    updateDocument,
    updateAllDocuments 
  } = useChecklistStore();

  // Estado local para cambios no confirmados
  const [localDocuments, setLocalDocuments] = useState([]);
  const [newDocumentName, setNewDocumentName] = useState('');
  const [editingDocumentId, setEditingDocumentId] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [newItemTexts, setNewItemTexts] = useState({});
  const [editDocumentName, setEditDocumentName] = useState('');
  const [hasPendingChanges, setHasPendingChanges] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializar con los datos del store
  useEffect(() => {
    if (persistedDocuments.length > 0 && !isInitialized) {
      setLocalDocuments(JSON.parse(JSON.stringify(persistedDocuments)));
      setIsInitialized(true);
    } else if (persistedDocuments.length === 0) {
      setLocalDocuments([]);
      setIsInitialized(true);
    }
  }, [persistedDocuments, isInitialized]);

  // Calcular progreso global basado en documentos locales
  const calculateGlobalProgress = (docs) => {
    if (docs.length === 0) return 0;
    
    const totalItems = docs.reduce((acc, doc) => acc + doc.checklistItems.length, 0);
    const totalCompleted = docs.reduce((acc, doc) => {
      const completed = doc.checklistItems.filter(item => item.completed).length;
      return acc + completed;
    }, 0);
    
    return totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;
  };

  const calculateDocumentProgress = (items) => {
    if (items.length === 0) return 0;
    const completed = items.filter(item => item.completed).length;
    return Math.round((completed / items.length) * 100);
  };

  const handleAddDocument = () => {
    if (newDocumentName.trim()) {
      // Agregar directamente al store (nuevo documento)
      addDocument(newDocumentName.trim());
      setNewDocumentName('');
      setIsInitialized(false); // Forzar reinicialización
    }
  };

  const handleRemoveDocument = (documentId) => {
    const doc = localDocuments.find(d => d.id === documentId);
    if (doc && doc.checklistItems.length > 1) {
      if (window.confirm('¿Estás seguro de eliminar este documento?')) {
        // Eliminar del store directamente
        removeDocument(documentId);
        setIsInitialized(false);
      }
    } else {
      alert('Debe haber al menos un documento con checklist.');
    }
  };

  const handleToggleItem = (documentId, itemId) => {
    setLocalDocuments(prev => prev.map(doc => {
      if (doc.id === documentId) {
        const updatedItems = doc.checklistItems.map(item => {
          if (item.id === itemId) {
            return { ...item, completed: !item.completed };
          }
          return item;
        });
        
        const completedPercentage = calculateDocumentProgress(updatedItems);
        
        return {
          ...doc,
          checklistItems: updatedItems,
          completedPercentage,
        };
      }
      return doc;
    }));
    
    setHasPendingChanges(prev => ({ ...prev, [documentId]: true }));
  };

  const handleStartEditDocument = (doc) => {
    setEditingDocumentId(doc.id);
    setEditDocumentName(doc.name);
  };

  const handleSaveDocumentName = (documentId) => {
    if (editDocumentName.trim()) {
      setLocalDocuments(prev => prev.map(doc => {
        if (doc.id === documentId) {
          return { ...doc, name: editDocumentName.trim() };
        }
        return doc;
      }));
      
      setEditingDocumentId(null);
      setHasPendingChanges(prev => ({ ...prev, [documentId]: true }));
    }
  };

  const handleAddChecklistItem = (documentId) => {
    const text = newItemTexts[documentId] || '';
    if (text.trim()) {
      setLocalDocuments(prev => prev.map(doc => {
        if (doc.id === documentId) {
          const newItem = {
            id: `item-${Date.now()}`,
            text: text.trim(),
            completed: false,
          };
          
          const updatedItems = [...doc.checklistItems, newItem];
          const completedPercentage = calculateDocumentProgress(updatedItems);
          
          return {
            ...doc,
            checklistItems: updatedItems,
            completedPercentage,
          };
        }
        return doc;
      }));
      
      setNewItemTexts(prev => ({ ...prev, [documentId]: '' }));
      setHasPendingChanges(prev => ({ ...prev, [documentId]: true }));
    }
  };

  const handleRemoveChecklistItem = (documentId, itemId) => {
    const doc = localDocuments.find(d => d.id === documentId);
    if (doc && doc.checklistItems.length > 1) {
      setLocalDocuments(prev => prev.map(doc => {
        if (doc.id === documentId) {
          const updatedItems = doc.checklistItems.filter(item => item.id !== itemId);
          const completedPercentage = calculateDocumentProgress(updatedItems);
          
          return {
            ...doc,
            checklistItems: updatedItems,
            completedPercentage,
          };
        }
        return doc;
      }));
      
      setHasPendingChanges(prev => ({ ...prev, [documentId]: true }));
    } else {
      alert('Debe haber al menos una tarea en el checklist.');
    }
  };

  const handleStartEditItem = (docId, item) => {
    setEditingItemId({ docId, itemId: item.id });
    setEditDocumentName(item.text);
  };

  const handleSaveItemText = (docId, itemId) => {
    if (editDocumentName.trim()) {
      setLocalDocuments(prev => prev.map(doc => {
        if (doc.id === docId) {
          const updatedItems = doc.checklistItems.map(item => {
            if (item.id === itemId) {
              return { ...item, text: editDocumentName.trim() };
            }
            return item;
          });
          
          return {
            ...doc,
            checklistItems: updatedItems,
          };
        }
        return doc;
      }));
      
      setEditingItemId(null);
      setHasPendingChanges(prev => ({ ...prev, [docId]: true }));
    }
  };

  const handleConfirmChanges = (documentId) => {
    const docToUpdate = localDocuments.find(d => d.id === documentId);
    if (docToUpdate) {
      // Actualizar solo este documento en el store
      updateDocument(docToUpdate);
      setHasPendingChanges(prev => ({ ...prev, [documentId]: false }));
    }
  };

  const handleConfirmAllChanges = () => {
    // Actualizar todos los documentos en el store
    updateAllDocuments(localDocuments);
    setHasPendingChanges({});
  };

  const handleDiscardChanges = (documentId) => {
    // Restaurar desde el store persistente
    const originalDoc = persistedDocuments.find(d => d.id === documentId);
    if (originalDoc) {
      setLocalDocuments(prev => prev.map(doc => 
        doc.id === documentId ? JSON.parse(JSON.stringify(originalDoc)) : doc
      ));
    }
    setHasPendingChanges(prev => ({ ...prev, [documentId]: false }));
  };

  const handleDiscardAllChanges = () => {
    // Restaurar todos los documentos desde el store
    setLocalDocuments(JSON.parse(JSON.stringify(persistedDocuments)));
    setHasPendingChanges({});
  };

  const getProgressColor = (percentage) => {
    if (percentage === 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    if (percentage >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  // Usar documentos locales para mostrar, pero progreso global del store para consistencia
  const displayDocuments = isInitialized ? localDocuments : persistedDocuments;
  const displayGlobalProgress = isInitialized 
    ? calculateGlobalProgress(localDocuments) 
    : persistedGlobalProgress;

  const hasAnyPendingChanges = Object.values(hasPendingChanges).some(value => value === true);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header con progreso global */}
      <div className="mb-8 bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Gestor de Checklist por Documento</h1>
            {hasAnyPendingChanges && (
              <div className="mt-2 flex items-center space-x-2 text-yellow-600">
                <AlertIcon />
                <span className="font-medium">¡Tienes cambios sin confirmar!</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-lg font-semibold text-gray-700">Progreso Global:</span>
            <div className="relative w-48">
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full transition-all duration-500 ${getProgressColor(displayGlobalProgress)}`}
                  style={{ width: `${displayGlobalProgress}%` }}
                />
              </div>
              <span className="absolute -top-6 right-0 text-sm font-bold text-gray-700">
                {displayGlobalProgress}%
              </span>
            </div>
          </div>
        </div>

        {/* Botones para confirmar/descartar todos los cambios */}
        {hasAnyPendingChanges && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <AlertIcon className="text-yellow-600" />
                <span className="font-medium text-yellow-800">
                  Tienes cambios pendientes en múltiples documentos
                </span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleDiscardAllChanges}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Descartar Todos
                </button>
                <button
                  onClick={handleConfirmAllChanges}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Confirmar Todos los Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Formulario para agregar nuevo documento */}
        <div className="flex space-x-4">
          <input
            type="text"
            value={newDocumentName}
            onChange={(e) => setNewDocumentName(e.target.value)}
            placeholder="Nombre del nuevo documento..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onKeyPress={(e) => e.key === 'Enter' && handleAddDocument()}
          />
          <button
            onClick={handleAddDocument}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <PlusIcon />
            <span>Agregar Documento</span>
          </button>
        </div>
      </div>

      {/* Tabla de documentos */}
      {displayDocuments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <p className="text-gray-600 text-lg">No hay documentos. ¡Agrega uno para comenzar!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {displayDocuments.map((document) => (
            <div
              key={document.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200"
            >
              {/* Header del documento */}
              <div className="px-6 py-4 bg-gray-50 border-b flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  {editingDocumentId === document.id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editDocumentName}
                        onChange={(e) => setEditDocumentName(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveDocumentName(document.id)}
                        className="p-1 text-green-600 hover:text-green-700"
                      >
                        <SaveIcon />
                      </button>
                      <button
                        onClick={() => setEditingDocumentId(null)}
                        className="p-1 text-red-600 hover:text-red-700"
                      >
                        <XIcon />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-bold text-gray-800">{document.name}</h2>
                      <button
                        onClick={() => handleStartEditDocument(document)}
                        className="p-1 text-gray-500 hover:text-blue-600"
                      >
                        <EditIcon />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  {/* Barra de progreso */}
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-700">
                      {document.completedPercentage}% completado
                    </span>
                    <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${getProgressColor(document.completedPercentage)}`}
                        style={{ width: `${document.completedPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Checklist items */}
              <div className="p-6">
                <div className="space-y-3 mb-6">
                  {document.checklistItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        <button
                          onClick={() => handleToggleItem(document.id, item.id)}
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                            item.completed
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-gray-300 hover:border-green-500'
                          }`}
                        >
                          {item.completed && <CheckIcon />}
                        </button>

                        {editingItemId?.docId === document.id && editingItemId?.itemId === item.id ? (
                          <div className="flex items-center space-x-2 flex-1">
                            <input
                              type="text"
                              value={editDocumentName}
                              onChange={(e) => setEditDocumentName(e.target.value)}
                              className="flex-1 px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveItemText(document.id, item.id)}
                              className="p-1 text-green-600 hover:text-green-700"
                            >
                              <SaveIcon />
                            </button>
                            <button
                              onClick={() => setEditingItemId(null)}
                              className="p-1 text-red-600 hover:text-red-700"
                            >
                              <XIcon />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span
                              className={`flex-1 ${item.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}
                            >
                              {item.text}
                            </span>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleStartEditItem(document.id, item)}
                                className="p-1 text-gray-500 hover:text-blue-600"
                              >
                                <EditIcon />
                              </button>
                              <button
                                onClick={() => handleRemoveChecklistItem(document.id, item.id)}
                                className="p-1 text-gray-500 hover:text-red-600"
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Formulario para agregar nueva tarea */}
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newItemTexts[document.id] || ''}
                    onChange={(e) => {
                      setNewItemTexts(prev => ({ ...prev, [document.id]: e.target.value }));
                    }}
                    placeholder="Agregar nueva tarea..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddChecklistItem(document.id)}
                  />
                  <button
                    onClick={() => handleAddChecklistItem(document.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <PlusIcon />
                    <span>Agregar</span>
                  </button>
                </div>

                {/* Indicador de cambios pendientes */}
                {hasPendingChanges[document.id] && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <AlertIcon className="text-yellow-600" />
                        <span className="text-yellow-800 font-medium">
                          Cambios pendientes de confirmación
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDiscardChanges(document.id)}
                          className="px-3 py-1 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
                        >
                          Descartar Cambios
                        </button>
                        <button
                          onClick={() => handleConfirmChanges(document.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Confirmar Cambios
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TablaChecklist;