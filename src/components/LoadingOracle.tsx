import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Moon, Sun, Star } from 'lucide-react';

interface LoadingOracleProps {
  message?: string;
  subMessage?: string;
}

const LoadingOracle: React.FC<LoadingOracleProps> = ({ 
  message = "O Oráculo está consultando as cartas...",
  subMessage = "Concentre-se em sua intenção"
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md">
      <div className="relative">
        {/* Círculos concêntricos animados */}
        <motion.div
          className="absolute inset-0 -m-8"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-32 h-32 rounded-full border border-primary/20 border-dashed" />
        </motion.div>
        
        <motion.div
          className="absolute inset-0 -m-12"
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-40 h-40 rounded-full border border-primary/10" />
        </motion.div>

        <motion.div
          className="absolute inset-0 -m-16"
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-48 h-48 rounded-full border-2 border-primary/5" />
        </motion.div>

        {/* Ícones orbitando */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          <motion.div 
            className="absolute -top-4 left-1/2 -translate-x-1/2"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Moon className="w-6 h-6 text-primary/60" />
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute inset-0"
          animate={{ rotate: -360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
          <motion.div 
            className="absolute -bottom-4 left-1/2 -translate-x-1/2"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          >
            <Sun className="w-6 h-6 text-primary/60" />
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        >
          <div className="absolute top-1/2 -right-4 -translate-y-1/2">
            <Star className="w-4 h-4 text-primary/40" />
          </div>
          <div className="absolute top-1/2 -left-4 -translate-y-1/2">
            <Star className="w-4 h-4 text-primary/40" />
          </div>
        </motion.div>

        {/* Centro - Carta pulsando */}
        <motion.div
          className="relative w-24 h-36 bg-gradient-to-br from-primary/20 to-secondary rounded-lg border-2 border-primary/40 flex items-center justify-center shadow-lg shadow-primary/20"
          animate={{ 
            scale: [1, 1.05, 1],
            boxShadow: [
              "0 0 20px hsl(var(--primary) / 0.2)",
              "0 0 40px hsl(var(--primary) / 0.4)",
              "0 0 20px hsl(var(--primary) / 0.2)"
            ]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles className="w-10 h-10 text-primary" />
          </motion.div>
        </motion.div>

        {/* Partículas */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-primary/40 rounded-full"
            initial={{ 
              x: 0, 
              y: 0,
              opacity: 0 
            }}
            animate={{ 
              x: Math.cos(i * 60 * Math.PI / 180) * 60,
              y: Math.sin(i * 60 * Math.PI / 180) * 60,
              opacity: [0, 1, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
            style={{
              left: "50%",
              top: "50%",
            }}
          />
        ))}
      </div>

      {/* Texto */}
      <div className="absolute bottom-1/3 text-center">
        <motion.p 
          className="text-lg font-serif text-primary mb-2"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {message}
        </motion.p>
        <motion.p 
          className="text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {subMessage}
        </motion.p>
      </div>
    </div>
  );
};

export default LoadingOracle;