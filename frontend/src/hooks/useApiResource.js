import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

const identity = (value) => value;

export default function useApiResource(path, transform = identity) {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState({
    data: undefined,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    api
      .get(path)
      .then((response) => {
        if (active) {
          setResource({
            data: transform(response.data),
            error: null,
            loading: false,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setResource({ data: undefined, error, loading: false });
        }
      });

    return () => {
      active = false;
    };
  }, [attempt, path, transform]);

  const retry = useCallback(() => {
    setResource({ data: undefined, error: null, loading: true });
    setAttempt((current) => current + 1);
  }, []);

  return { ...resource, retry };
}
