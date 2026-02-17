export const MadeWithDyad = () => {
  return (
    <motion.div 
      className="p-4 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2 }}
    >
      <a 
        href="https://resende.com.br/lp/pedroluz/" 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-sm text-muted-foreground hover:text-primary transition-colors duration-300 inline-flex items-center gap-2 group"
      >
        <span>Desenvolvido por</span>
        <span className="font-medium text-primary group-hover:underline">Pedro Luz</span>
        <motion.span
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="inline-block"
        >
          ✨
        </motion.span>
      </a>
    </motion.div>
  );
};