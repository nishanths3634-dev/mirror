globalThis.MirrorRaycasting = (() => {
  function createRaycaster({ getMirrors, getObstacles, maxReflections, maxDistance }) {
    const RAY_EPSILON = 0.01;
    const RAY_PARALLEL_EPSILON = 1e-9;

    function rayRectangleDistance(originX, originY, directionX, directionY, rectangle) {
      let near = 0;
      let far = Infinity;
      const axes = [
        [originX, directionX, rectangle.x, rectangle.x + rectangle.width],
        [originY, directionY, rectangle.y, rectangle.y + rectangle.height],
      ];

      for (const [origin, direction, minimum, maximum] of axes) {
        if (Math.abs(direction) < RAY_PARALLEL_EPSILON) {
          if (origin < minimum || origin > maximum) {
            return null;
          }
          continue;
        }

        const first = (minimum - origin) / direction;
        const second = (maximum - origin) / direction;
        near = Math.max(near, Math.min(first, second));
        far = Math.min(far, Math.max(first, second));

        if (far < near) {
          return null;
        }
      }

      return far < RAY_EPSILON ? null : near;
    }

    function findNearestObstacleHit(originX, originY, directionX, directionY) {
      let nearestHit = null;

      for (const { rectangle, type } of getObstacles()) {
        const distance = rayRectangleDistance(originX, originY, directionX, directionY, rectangle);
        if (distance !== null && (nearestHit === null || distance < nearestHit.distance)) {
          nearestHit = { distance, type };
        }
      }

      return nearestHit;
    }

    function findNearestMirrorHit(originX, originY, directionX, directionY) {
      let nearestHit = null;

      for (const mirror of getMirrors()) {
        const segmentX = mirror.x2 - mirror.x1;
        const segmentY = mirror.y2 - mirror.y1;
        const offsetX = mirror.x1 - originX;
        const offsetY = mirror.y1 - originY;
        const denominator = directionX * segmentY - directionY * segmentX;

        if (Math.abs(denominator) < RAY_PARALLEL_EPSILON) {
          continue;
        }

        const distance = (offsetX * segmentY - offsetY * segmentX) / denominator;
        const segmentPosition = (offsetX * directionY - offsetY * directionX) / denominator;
        if (
          distance > RAY_EPSILON &&
          segmentPosition >= -RAY_PARALLEL_EPSILON &&
          segmentPosition <= 1 + RAY_PARALLEL_EPSILON &&
          (nearestHit === null || distance < nearestHit.distance)
        ) {
          nearestHit = {
            distance,
            x: originX + directionX * distance,
            y: originY + directionY * distance,
            mirror,
          };
        }
      }

      return nearestHit;
    }

    function traceRay(originX, originY, directionX, directionY) {
      const segments = [];
      let remainingDistance = maxDistance;
      let reflections = 0;

      for (let bounce = 0; bounce <= maxReflections; bounce += 1) {
        const obstacleHit = findNearestObstacleHit(originX, originY, directionX, directionY);
        const mirrorHit = findNearestMirrorHit(originX, originY, directionX, directionY);
        const hitMirror = mirrorHit !== null &&
          (obstacleHit === null || mirrorHit.distance < obstacleHit.distance);
        const hit = hitMirror ? mirrorHit : obstacleHit;

        if (hit === null || hit.distance >= remainingDistance) {
          segments.push({
            x1: originX,
            y1: originY,
            x2: originX + directionX * remainingDistance,
            y2: originY + directionY * remainingDistance,
            hitType: "range",
            reflected: reflections > 0,
          });
          break;
        }

        const hitX = originX + directionX * hit.distance;
        const hitY = originY + directionY * hit.distance;
        segments.push({
          x1: originX,
          y1: originY,
          x2: hitX,
          y2: hitY,
          hitType: hitMirror ? "mirror" : hit.type,
          reflected: reflections > 0,
        });
        remainingDistance -= hit.distance;

        if (!hitMirror || reflections === maxReflections) {
          break;
        }

        const mirrorX = hit.mirror.x2 - hit.mirror.x1;
        const mirrorY = hit.mirror.y2 - hit.mirror.y1;
        const mirrorLength = Math.hypot(mirrorX, mirrorY);
        const normalX = -mirrorY / mirrorLength;
        const normalY = mirrorX / mirrorLength;
        const projection = directionX * normalX + directionY * normalY;
        directionX -= 2 * projection * normalX;
        directionY -= 2 * projection * normalY;
        // Offset the next ray so it does not immediately hit this mirror again.
        originX = hitX + directionX * RAY_EPSILON;
        originY = hitY + directionY * RAY_EPSILON;
        remainingDistance -= RAY_EPSILON;
        if (remainingDistance <= RAY_EPSILON) {
          break;
        }
        reflections += 1;
      }

      return segments;
    }

    function isEntityRevealed(entity, segments) {
      return getEntityRayDistance(entity, segments) !== null;
    }

    function getEntityRayDistance(entity, segments) {
      let distanceAlongRay = 0;
      let nearestDistance = null;

      for (const segment of segments) {
        if (!segment.reflected) {
          continue;
        }

        const lineX = segment.x2 - segment.x1;
        const lineY = segment.y2 - segment.y1;
        const lineLength = Math.hypot(lineX, lineY);
        const lineLengthSquared = lineLength * lineLength;
        const projection = lineLengthSquared === 0
          ? 0
          : Math.max(0, Math.min(1, (
            (entity.x - segment.x1) * lineX +
            (entity.y - segment.y1) * lineY
          ) / lineLengthSquared));
        const nearestX = segment.x1 + projection * lineX;
        const nearestY = segment.y1 + projection * lineY;
        const distanceX = entity.x - nearestX;
        const distanceY = entity.y - nearestY;

        if (distanceX * distanceX + distanceY * distanceY <= entity.radius * entity.radius) {
          const hitDistance = distanceAlongRay + projection * lineLength;
          nearestDistance = nearestDistance === null
            ? hitDistance
            : Math.min(nearestDistance, hitDistance);
        }
        distanceAlongRay += lineLength;
      }

      return nearestDistance;
    }

    return {
      findNearestObstacleHit,
      traceRay,
      isEntityRevealed,
      getEntityRayDistance,
    };
  }

  return { createRaycaster };
})();
