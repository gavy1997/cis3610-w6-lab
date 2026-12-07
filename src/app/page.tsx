useEffect(() => {
  let cancelled = false;

  async function initResources() {
    const res = await fetch("/api/resources");
    if (res.ok && !cancelled) {
      const json = await res.json();
      setItems(json.items || []);
    }
  }

  initResources();

  return () => {
    cancelled = true;
  };
}, []);