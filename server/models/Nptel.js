const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class NptelStudent extends Model {
  toJSON() {
    const values = { ...this.get() };
    values._id = values.id;
    return values;
  }
}

NptelStudent.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    roll: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    dob: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    adm: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    prog: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    batch: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    sem: {
      type: DataTypes.STRING,
      defaultValue: '1st Semester',
    },
    mobile: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    email: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    cb: {
      // Credits earned before portal
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'NptelStudent',
    tableName: 'nptel_students',
    timestamps: true,
  }
);

class NptelRecord extends Model {
  toJSON() {
    const values = { ...this.get() };
    values._id = values.id;
    return values;
  }
}

NptelRecord.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    roll: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    platform: {
      type: DataTypes.STRING,
      defaultValue: 'NPTEL',
    },
    nreg: {
      // Registered for certification: 'Yes' | 'No' | 'Pending'
      type: DataTypes.STRING,
      defaultValue: 'Yes',
    },
    course: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    enrId: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    examDate: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    examStatus: {
      type: DataTypes.STRING,
      defaultValue: 'Appeared',
    },
    score: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    result: {
      type: DataTypes.STRING,
      defaultValue: 'Pending',
    },
    credits: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    certUrl: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    certName: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    upAt: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    emailed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    sent: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    rejected: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    remark: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    erpSt: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    erpDate: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    updBy: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    vby: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    issue: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    esc: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    closeDate: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    erpRemark: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
  },
  {
    sequelize,
    modelName: 'NptelRecord',
    tableName: 'nptel_records',
    timestamps: true,
  }
);

class NptelSetting extends Model {}

NptelSetting.init(
  {
    key: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    value: {
      type: DataTypes.TEXT,
      defaultValue: '{}',
    },
  },
  {
    sequelize,
    modelName: 'NptelSetting',
    tableName: 'nptel_settings',
    timestamps: true,
  }
);

module.exports = {
  NptelStudent,
  NptelRecord,
  NptelSetting,
};

