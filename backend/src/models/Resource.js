/**
 * @what Mongoose schema for shared heavy machinery and equipment.
 * @why  Enables cross-department visibility of idle equipment so agencies avoid redundant rentals.
 * @how  Tracks resource name, type, owning department, total/available quantities, and operational status.
 */
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    // Display name of the equipment, vehicle, or asset
    name: {
      type: String,
      required: true,
      trim: true
    },

    // Classification used for inventory filtering and browsing
    category: {
      type: String,
      enum: [
        "equipment",
        "vehicle",
        "facility",
        "personnel",
        "materials",
        "technology",
        "other"
      ],
      required: true
    },

    // Technical specifications or usage notes
    description: {
      type: String,
      default: ""
    },

    // Total inventory count owned by the department
    quantity: {
      type: Number,
      required: true,
      min: 0
    },

    // Remaining unallocated units currently available for borrowing
    availableQuantity: {
      type: Number,
      required: true,
      min: 0
    },

    // Unit of measurement (e.g., "machines", "vehicles", "tons")
    unit: {
      type: String,
      default: "units"
    },

    // Department that owns and approves requests for this resource
    ownerDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    // Depot or yard where the resource is stationed
    location: {
      type: String,
      default: ""
    },

    // Optional GPS coordinates of the storage yard/site
    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null
    },

    // Availability state (automatically kept in sync by the pre-save hook below)
    status: {
      type: String,
      enum: ["available", "partially_available", "unavailable", "maintenance"],
      default: "available"
    },

    // Searchable keywords for quick resource discovery
    tags: [{ type: String, trim: true }],

    // Soft-delete / active inventory flag
    isActive: {
      type: Boolean,
      default: true
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Auto-update status based on available quantity
resourceSchema.pre("save", function () {
  if (this.availableQuantity <= 0) {
    this.status = "unavailable";
  } else if (this.availableQuantity < this.quantity) {
    this.status = "partially_available";
  } else {
    this.status = "available";
  }
});

module.exports = mongoose.model("Resource", resourceSchema);
