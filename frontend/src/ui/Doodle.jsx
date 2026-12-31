import React from "react";

const Doodle = () => {
  // New piece at the TOP of Red (inward notch on bottom matches Red's top outward tab)
  const topOfRedPath =
    "M 118 -38 C 145 -44, 252 -44, 278 -32 C 288 -12, 286 78, 280 112 C 258 116, 236 116, 228 100 C 218 82, 236 44, 200 44 C 164 44, 182 82, 172 100 C 164 116, 138 116, 114 112 C 106 78, 108 -12, 118 -38 Z";

  // Exact 4 interlocking puzzle paths matching the reference image:
  // - Top-Left: outward tabs on top, left, right, bottom
  // - Top-Right: inward notch on left, inward notch on bottom
  // - Bottom-Left: inward notch on top, inward notch on right
  // - Bottom-Right: outward tabs on top, left, right, bottom
  const topLeftPath =
    "M 110 150 C 110 120, 145 120, 175 120 C 185 120, 188 100, 178 88 C 165 72, 178 48, 200 48 C 222 48, 235 72, 222 88 C 212 100, 215 120, 225 120 C 255 120, 285 122, 285 150 C 285 180, 285 190, 295 195 C 310 202, 330 185, 335 215 C 340 245, 310 248, 295 240 C 285 235, 285 260, 285 280 C 285 295, 255 295, 228 295 C 218 295, 216 312, 225 326 C 236 344, 220 365, 198 365 C 176 365, 162 344, 172 326 C 180 312, 178 295, 168 295 C 140 295, 110 295, 110 280 C 110 250, 108 242, 95 238 C 78 232, 60 246, 52 220 C 44 194, 70 182, 92 192 C 106 198, 110 185, 110 150 Z";

  const topRightPath =
    "M 295 135 C 325 125, 430 120, 458 145 C 475 160, 470 260, 462 288 C 445 292, 428 290, 422 272 C 414 248, 376 248, 368 272 C 362 290, 322 292, 295 290 C 292 260, 296 250, 312 246 C 338 240, 345 198, 312 192 C 295 188, 292 162, 295 135 Z";

  const bottomLeftPath =
    "M 110 302 C 135 298, 158 300, 164 316 C 170 334, 158 372, 198 372 C 238 372, 228 334, 234 316 C 240 300, 265 298, 285 302 C 288 330, 284 345, 268 352 C 244 362, 240 402, 268 412 C 284 418, 288 438, 285 462 C 255 468, 145 468, 112 458 C 102 425, 102 335, 110 302 Z";

  const bottomRightPath =
    "M 295 300 C 325 298, 360 300, 368 282 C 378 260, 412 260, 422 282 C 430 300, 455 298, 465 312 C 472 340, 470 355, 485 360 C 505 366, 525 352, 532 378 C 540 404, 514 418, 492 406 C 478 398, 470 412, 470 442 C 470 465, 442 468, 418 468 C 406 468, 405 485, 414 500 C 426 520, 410 546, 386 546 C 362 546, 348 522, 358 502 C 366 486, 365 468, 352 468 C 322 468, 295 466, 292 442 C 290 418, 288 408, 272 404 C 248 398, 246 364, 272 358 C 288 354, 290 330, 295 300 Z";

  // New piece at the BOTTOM of Yellow (inward notch on top matches Yellow's bottom outward tab)
  const bottomOfYellowPath =
    "M 296 476 C 320 472, 342 474, 350 492 C 358 510, 344 552, 386 552 C 428 552, 416 510, 424 492 C 432 474, 454 472, 468 476 C 474 506, 472 595, 462 622 C 435 634, 328 634, 300 622 C 290 595, 290 506, 296 476 Z";

  return (
    <div
      className="relative bg-[var(--bg-secondary)]/50"
      style={{
        width: "100%",
        height: "100%",
        margin: 0,
        padding: 0,
        lineHeight: 0,
        overflow: "hidden",
      }}
    >
      {/* Logo in Top Right */}
      <img
        src="./logo.svg"
        alt="Logo"
        className="absolute top-4 right-4 z-12 h-12 w-auto object-contain"
      />

      <svg
        viewBox="35 -58 510 710"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ display: "block", width: "100%", height: "100%" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Solid Color Fills */}
        <g>
          {/* Top of Red: Blue */}
          <path d={topOfRedPath} fill="var(--google-blue)" />
          {/* Top-Left: Red */}
          <path d={topLeftPath} fill="var(--google-red)" />
          {/* Top-Right: Green */}
          <path d={topRightPath} fill="var(--google-green)" />
          {/* Bottom-Left: Blue */}
          <path d={bottomLeftPath} fill="var(--google-blue)" />
          {/* Bottom-Right: Yellow */}
          <path d={bottomRightPath} fill="var(--google-yellow)" />
          {/* Bottom of Yellow: Green */}
          <path d={bottomOfYellowPath} fill="var(--google-green)" />
        </g>

        {/* Slightly Offset Hand-Drawn Style Black Outlines */}
        <g
          fill="none"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(5, -3)"
        >
          <path d={topOfRedPath} />
          <path d={topLeftPath} />
          <path d={topRightPath} />
          <path d={bottomLeftPath} />
          <path d={bottomRightPath} />
          <path d={bottomOfYellowPath} />
        </g>
      </svg>
    </div>
  );
};

export default Doodle;
