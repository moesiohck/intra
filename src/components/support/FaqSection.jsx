import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { HelpCircle, ChevronRight, ChevronDown, FilePlus, Trash2 } from 'lucide-react';

const FaqSection = ({ faqItems, canManageFaq, onAddFaq, onDeleteFaq, loading }) => {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (id) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-card rounded-xl p-6 shadow-lg border border-border"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold flex items-center text-foreground">
          <HelpCircle className="w-6 h-6 mr-2 text-primary" />
          FAQ - Perguntas Frequentes
        </h2>
        {canManageFaq && (
          <Button size="sm" onClick={onAddFaq} disabled={loading}>
            <FilePlus className="w-4 h-4 mr-2" /> Adicionar FAQ
          </Button>
        )}
      </div>
      {faqItems.length === 0 ? (
        <p className="text-muted-foreground">Nenhum item de FAQ disponível no momento.</p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {faqItems.map((faq) => (
            <div key={faq.id} className="border-b border-border last:border-b-0">
              <button
                className="w-full flex items-center justify-between p-3 text-left hover:bg-accent rounded-t-lg"
                onClick={() => toggleFaq(faq.id)}
                disabled={loading}
              >
                <span className="font-medium text-foreground">{faq.question}</span>
                <div className="flex items-center">
                  {canManageFaq && (
                    <Button variant="ghost" size="icon" className="mr-2 text-destructive hover:text-destructive/80 h-7 w-7" onClick={(e) => { e.stopPropagation(); onDeleteFaq(faq.id); }} disabled={loading}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                  {openFaq === faq.id ? <ChevronDown className="w-5 h-5 text-muted-foreground" /> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
                </div>
              </button>
              <AnimatePresence>
                {openFaq === faq.id && (
                  <motion.div
                    key={`faq-answer-${faq.id}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 pt-0 text-muted-foreground text-sm whitespace-pre-wrap"
                  >
                    {faq.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default FaqSection;