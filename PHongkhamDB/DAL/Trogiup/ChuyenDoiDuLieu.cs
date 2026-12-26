using System;
using System.Collections.Generic;
using System.Data;
using System.Reflection;

namespace DAL.TroGiup
{
    public static class ChuyenDoiDuLieu
    {
        public static List<T> ConvertTo<T>(this DataTable table)
        {
            if (table == null) return null;
            List<DataRow> rows = new List<DataRow>();
            foreach (DataRow row in table.Rows)
            {
                rows.Add(row);
            }
            return ConvertTo<T>(rows);
        }

        public static List<T> ConvertTo<T>(IList<DataRow> rows)
        {
            List<T> list = null;
            if (rows != null)
            {
                list = new List<T>();
                foreach (DataRow row in rows)
                {
                    T item = CreateItem<T>(row);
                    list.Add(item);
                }
            }
            return list;
        }

        public static T CreateItem<T>(DataRow row)
        {
            T obj = default(T);
            if (row != null)
            {
                obj = Activator.CreateInstance<T>();
                foreach (DataColumn column in row.Table.Columns)
                {
                    PropertyInfo prop = obj.GetType().GetProperty(column.ColumnName, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                    if (prop != null)
                    {
                        try
                        {
                            object value = row[column.ColumnName];
                            if (value != DBNull.Value)
                            {
                                Type propType = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
                                prop.SetValue(obj, Convert.ChangeType(value, propType), null);
                            }
                        }
                        catch
                        {
                            // Bo qua neu lech kieu du lieu
                        }
                    }
                }
            }
            return obj;
        }
    }
}