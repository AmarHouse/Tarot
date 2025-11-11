const handleDownloadAudio = () => {
    if (audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      // Usando a extensão .mp3, que é o formato final após a concatenação
      const filename = `Consulta_Tarot_Audio_${personalInfo?.name || 'Anonimo'}_${readingDate?.toISOString().split('T')[0] || 'data'}.mp3`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showSuccess("Download do áudio iniciado!");
    } else {
      showError("Áudio não está pronto para download.");
    }
  };