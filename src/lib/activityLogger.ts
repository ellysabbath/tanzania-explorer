import { useActivity } from '../context/ActivityContext';
import { useAuth } from '../context/AuthContext';

/** Log a view of a place */
export function useLogPlaceView() {
  const { log } = useActivity();
  return (place: { id: string; name: string; category: string; region: string }) => {
    log('place_view', `Viewed ${place.name}`, {
      description: `${place.category} · ${place.region} region`,
      link: `/place/${place.id}`,
    });
  };
}

/** Log a view of a guide */
export function useLogGuideView() {
  const { log } = useActivity();
  return (guide: { id: string; name: string }) => {
    log('guide_view', `Viewed guide ${guide.name}`, {
      link: `/guides/${guide.id}`,
    });
  };
}

/** Log a view of a stay */
export function useLogStayView() {
  const { log } = useActivity();
  return (stay: { id: string; name: string }) => {
    log('stay_view', `Viewed stay ${stay.name}`, {
      link: `/stays/${stay.id}`,
    });
  };
}