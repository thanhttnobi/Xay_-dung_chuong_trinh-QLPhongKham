using Microsoft.Extensions.Configuration;
using System;
using System.Data;
using System.Data.SqlClient;

namespace DAL.TroGiup
{
    public interface IKetNoiCSDL
    {
        DataTable ExecuteSProcedureReturnDataTable(out string msgError, string sprocedureName, params object[] paramObjects);
        object ExecuteScalarSProcedureWithTransaction(out string msgError, string sprocedureName, params object[] paramObjects);
    }

    public class KetNoiCSDL : IKetNoiCSDL
    {
        public string StrConnection { get; set; }

        public KetNoiCSDL(IConfiguration configuration)
        {
            StrConnection = configuration["ConnectionStrings:DefaultConnection"];
        }

        public DataTable ExecuteSProcedureReturnDataTable(out string msgError, string sprocedureName, params object[] paramObjects)
        {
            DataTable tb = new DataTable();
            msgError = "";
            try
            {
                using (SqlConnection conn = new SqlConnection(StrConnection))
                {
                    using (SqlCommand cmd = new SqlCommand(sprocedureName, conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        int parameterInput = paramObjects.Length / 2;
                        int j = 0;
                        for (int i = 0; i < parameterInput; i++)
                        {
                            string paramName = Convert.ToString(paramObjects[j++]).Trim();
                            object value = paramObjects[j++];
                            cmd.Parameters.Add(new SqlParameter(paramName, value ?? DBNull.Value));
                        }

                        conn.Open();
                        using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                        {
                            da.Fill(tb);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                tb = null;
                msgError = ex.Message;
            }
            return tb;
        }

        public object ExecuteScalarSProcedureWithTransaction(out string msgError, string sprocedureName, params object[] paramObjects)
        {
            msgError = "";
            object result = null;
            using (SqlConnection conn = new SqlConnection(StrConnection))
            {
                conn.Open();
                using (SqlTransaction trans = conn.BeginTransaction())
                {
                    try
                    {
                        using (SqlCommand cmd = new SqlCommand(sprocedureName, conn, trans))
                        {
                            cmd.CommandType = CommandType.StoredProcedure;
                            int parameterInput = paramObjects.Length / 2;
                            int j = 0;
                            for (int i = 0; i < parameterInput; i++)
                            {
                                string paramName = Convert.ToString(paramObjects[j++]).Trim();
                                object value = paramObjects[j++];
                                cmd.Parameters.Add(new SqlParameter(paramName, value ?? DBNull.Value));
                            }

                            result = cmd.ExecuteScalar();
                        }
                        trans.Commit();
                    }
                    catch (Exception ex)
                    {
                        trans.Rollback();
                        result = null;
                        msgError = ex.Message;
                    }
                }
            }
            return result;
        }
    }
}